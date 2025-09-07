
'use server';

import { z } from 'zod';
import type { UrgencyLevel, PostType } from '@/lib/types';
import { createPost, addCommentToPost } from '@/lib/post-service';
import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/firebase-admin'; // Use admin SDK for server actions
import { followUser, unfollowUser, getUserProfileOnce } from '@/lib/user-service';


// --- GAS OPTIMIZER ---
const OptimizeGasFeesInputSchema = z.object({
  urgencyLevel: z.enum(['low', 'medium', 'high']),
});

type Suggestion = {
  estimatedFee: number;
  recommendation: string;
  timingSuggestion?: string;
}

// Mocked response since the flow is not fully provided
const mockOptimizeGasFees = async (input: { urgencyLevel: UrgencyLevel }): Promise<Suggestion> => {
  await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
  switch (input.urgencyLevel) {
    case 'low':
      return {
        estimatedFee: 15,
        recommendation: "For low urgency, a gas price of 15 Gwei is optimal. Your transaction may take a few minutes to confirm.",
        timingSuggestion: "Consider sending after 10 PM local time for potentially lower fees.",
      };
    case 'medium':
      return {
        estimatedFee: 30,
        recommendation: "A gas price of 30 Gwei provides a balance of cost and speed. Confirmation should take less than a minute.",
        timingSuggestion: "Current network traffic is moderate.",
      };
    case 'high':
      return {
        estimatedFee: 50,
        recommendation: "For high urgency, use 50 Gwei to ensure confirmation in the next block (usually < 15 seconds).",
        timingSuggestion: "Network is busy, but this fee should prioritize your transaction.",
      };
    default:
        return {
            estimatedFee: 0,
            recommendation: "Could not estimate gas fee.",
            timingSuggestion: "Please try again.",
        }
  }
};

type GasFormState = {
  suggestion: Suggestion | null;
  error: string | null;
}

export async function getGasFeeSuggestion(prevState: GasFormState, formData: FormData): Promise<GasFormState> {
  const validatedFields = OptimizeGasFeesInputSchema.safeParse({
    urgencyLevel: formData.get('urgencyLevel'),
  });

  if (!validatedFields.success) {
    return {
      error: 'Invalid urgency level.',
      suggestion: null,
    };
  }

  try {
    const suggestion = await mockOptimizeGasFees(validatedFields.data);
    
    return { suggestion, error: null };
  } catch (error) {
    console.error(error);
    return {
      error: 'Failed to get gas fee suggestion from AI.',
      suggestion: null,
    };
  }
}

// --- POST CREATION ---

const createPostSchemaBase = z.object({
  type: z.enum(['text', 'statement', 'blog', 'images', 'video', 'poll', 'link']),
  content: z.string().optional(),
  title: z.string().optional(),
  linkUrl: z.string().url("Please enter a valid URL.").optional(),
  pollOptions: z.array(z.string().min(1, "Option cannot be empty.")).optional(),
  idToken: z.string().min(1, "Authentication token is missing."),
});


type PostFormState = {
  message: string | null;
  error: string | null;
}

export async function handleCreatePost(prevState: PostFormState, formData: FormData): Promise<PostFormState> {
  const pollOptions = formData.getAll('pollOptions[]').filter(opt => typeof opt === 'string' && opt.trim() !== '') as string[];
  
  const rawData = {
    type: formData.get('type'),
    content: formData.get('content'),
    title: formData.get('title'),
    linkUrl: formData.get('linkUrl'),
    pollOptions: pollOptions.length > 0 ? pollOptions : undefined,
    idToken: formData.get('idToken')
  };

  const preliminaryParse = createPostSchemaBase.safeParse(rawData);

  if (!preliminaryParse.success) {
      return { message: null, error: 'Invalid form data or missing authentication.' };
  }
  
  const { idToken } = preliminaryParse.data;

  try {
    const decodedToken = await auth.verifyIdToken(idToken);
    const authorUid = decodedToken.uid;
    const authorProfile = await getUserProfileOnce(authorUid);

    if (!authorProfile) {
        return { message: null, error: 'Could not find user profile.' };
    }

    const isPremium = authorProfile.isPremium || false;
    const characterLimit = isPremium ? 3000 : 300;

    const refinedPostSchema = createPostSchemaBase.refine(data => {
        const contentLength = data.content?.length || 0;
        return contentLength <= characterLimit;
    }, {
        message: `Content cannot exceed ${characterLimit} characters.`,
        path: ["content"],
    }).refine(data => {
         if (data.type === 'blog' || data.type === 'statement') {
            return data.content && data.content.trim().length > 0;
        }
        return true;
    }, {
        message: "Content cannot be empty for this post type.",
        path: ["content"],
    }).refine(data => {
        if (data.type === 'poll') {
            return data.pollOptions && data.pollOptions.length >= 2;
        }
        return true;
    }, {
        message: "A poll must have at least two options.",
        path: ['pollOptions']
    }).refine(data => {
        if(data.type === 'link') {
            return data.linkUrl && data.linkUrl.trim().length > 0
        }
        return true;
    }, {
        message: 'A link post must have a URL.',
        path: ['linkUrl']
    });

    
    const validatedFields = refinedPostSchema.safeParse(preliminaryParse.data);

    if (!validatedFields.success) {
        const errors = validatedFields.error.flatten().fieldErrors;
      return {
        message: null,
        error: errors.content?.[0] || errors.title?.[0] || errors.linkUrl?.[0] || errors.pollOptions?.[0] || 'Invalid post data.',
      };
    }

    const { type, content, title, linkUrl, pollOptions: validPollOptions } = validatedFields.data;

    await createPost(authorUid, { 
        type, 
        content, 
        title, 
        linkUrl, 
        pollOptions: validPollOptions 
    });
    
    revalidatePath('/'); // Revalidate the homepage feed
    return { message: 'Post created successfully!', error: null };

  } catch (error) {
    console.error("Error creating post:", error);
    if ((error as any).code === 'auth/id-token-expired') {
        return { message: null, error: 'Your session has expired. Please log in again.'}
    }
    return { message: null, error: 'An unexpected error occurred while creating the post.' };
  }
}

// --- COMMENT CREATION ---

const createCommentSchema = z.object({
    content: z.string().min(1, "Comment cannot be empty.").max(500, "Comment is too long."),
    postId: z.string(),
    idToken: z.string().min(1, "Authentication token is missing."),
});

type CommentFormState = {
    error: string | null;
}

export async function handleAddComment(prevState: CommentFormState, formData: FormData): Promise<CommentFormState> {
    const validatedFields = createCommentSchema.safeParse({
        content: formData.get('content'),
        postId: formData.get('postId'),
        idToken: formData.get('idToken'),
    });

    if (!validatedFields.success) {
        return { error: 'Invalid comment data or missing authentication.' };
    }

    try {
        const decodedToken = await auth.verifyIdToken(validatedFields.data.idToken);
        const authorUid = decodedToken.uid;

        await addCommentToPost(validatedFields.data.postId, authorUid, validatedFields.data.content);

        revalidatePath(`/post/${validatedFields.data.postId}`);
        return { error: null };
    } catch (error) {
        console.error("Error adding comment:", error);
        return { error: 'Failed to add comment.' };
    }
}

// --- FOLLOW ACTIONS ---

const followSchema = z.object({
  targetUserId: z.string(),
  idToken: z.string().min(1, "Authentication token is missing."),
});

type FollowFormState = {
    error: string | null;
}

export async function handleFollowUser(prevState: FollowFormState, formData: FormData): Promise<FollowFormState> {
     const validatedFields = followSchema.safeParse({
        targetUserId: formData.get('targetUserId'),
        idToken: formData.get('idToken'),
    });

    if (!validatedFields.success) {
        return { error: 'Invalid user to follow or missing authentication.' };
    }

    try {
        const decodedToken = await auth.verifyIdToken(validatedFields.data.idToken);
        const followerId = decodedToken.uid;
        const { targetUserId } = validatedFields.data;

        await followUser(followerId, targetUserId);
        
        revalidatePath(`/profile`);
        revalidatePath(`/profile/${targetUserId}`); // Invalidate target's profile
        
        return { error: null };
    } catch (error) {
        console.error("Error following user:", error);
        return { error: 'Failed to follow user.' };
    }
}


export async function handleUnfollowUser(prevState: FollowFormState, formData: FormData): Promise<FollowFormState> {
     const validatedFields = followSchema.safeParse({
        targetUserId: formData.get('targetUserId'),
        idToken: formData.get('idToken'),
    });

    if (!validatedFields.success) {
        return { error: 'Invalid user to unfollow or missing authentication.' };
    }

    try {
        const decodedToken = await auth.verifyIdToken(validatedFields.data.idToken);
        const followerId = decodedToken.uid;
        const { targetUserId } = validatedFields.data;

        await unfollowUser(followerId, targetUserId);
        
        revalidatePath(`/profile`);
        revalidatePath(`/profile/${targetUserId}`);

        return { error: null };
    } catch (error) {
        console.error("Error unfollowing user:", error);
        return { error: 'Failed to unfollow user.' };
    }
}
