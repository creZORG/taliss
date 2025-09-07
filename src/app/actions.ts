
'use server';

import { z } from 'zod';
import type { UrgencyLevel, PostType } from '@/lib/types';
import { createPost, addCommentToPost } from '@/lib/post-service';
import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/firebase-admin'; // Use admin SDK for server actions
import { cookies } from 'next/headers';
import { followUser, unfollowUser } from '@/lib/user-service';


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

const createPostSchema = z.object({
  type: z.enum(['text', 'statement', 'blog', 'gallery', 'video', 'poll', 'link']),
  content: z.string().max(10000, "Content is too long.").optional(),
  title: z.string().max(200, "Title is too long.").optional(),
}).refine(data => {
    if (data.type === 'blog' || data.type === 'statement') {
        return data.content && data.content.trim().length > 0;
    }
    return true;
}, {
    message: "Content cannot be empty for this post type.",
    path: ["content"],
});


type PostFormState = {
  message: string | null;
  error: string | null;
}

export async function handleCreatePost(prevState: PostFormState, formData: FormData): Promise<PostFormState> {
  const sessionCookie = cookies().get('session')?.value;
  if (!sessionCookie) {
    return { message: null, error: 'You must be logged in to create a post.' };
  }

  try {
    const decodedToken = await auth.verifySessionCookie(sessionCookie, true);
    const authorUid = decodedToken.uid;
    
    const validatedFields = createPostSchema.safeParse({
      type: formData.get('type'),
      content: formData.get('content'),
      title: formData.get('title'),
    });

    if (!validatedFields.success) {
        const errors = validatedFields.error.flatten().fieldErrors;
      return {
        message: null,
        error: errors.type?.[0] || errors.content?.[0] || errors.title?.[0] || 'Invalid post data.',
      };
    }

    const { type, content, title } = validatedFields.data;

    await createPost(authorUid, { type, content, title });
    
    revalidatePath('/'); // Revalidate the homepage feed
    return { message: 'Post created successfully!', error: null };

  } catch (error) {
    console.error("Error creating post:", error);
    return { message: null, error: 'An unexpected error occurred while creating the post.' };
  }
}

// --- COMMENT CREATION ---

const createCommentSchema = z.object({
    content: z.string().min(1, "Comment cannot be empty.").max(500, "Comment is too long."),
    postId: z.string(),
});

type CommentFormState = {
    error: string | null;
}

export async function handleAddComment(prevState: CommentFormState, formData: FormData): Promise<CommentFormState> {
    const sessionCookie = cookies().get('session')?.value;
    if (!sessionCookie) {
        return { error: 'You must be logged in to comment.' };
    }

    const validatedFields = createCommentSchema.safeParse({
        content: formData.get('content'),
        postId: formData.get('postId'),
    });

    if (!validatedFields.success) {
        return { error: 'Invalid comment data.' };
    }

    try {
        const decodedToken = await auth.verifySessionCookie(sessionCookie, true);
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
});

type FollowFormState = {
    error: string | null;
}

export async function handleFollowUser(prevState: FollowFormState, formData: FormData): Promise<FollowFormState> {
    const sessionCookie = cookies().get('session')?.value;
    if (!sessionCookie) {
        return { error: 'You must be logged in to follow users.' };
    }
     const validatedFields = followSchema.safeParse({
        targetUserId: formData.get('targetUserId'),
    });

    if (!validatedFields.success) {
        return { error: 'Invalid user to follow.' };
    }

    try {
        const decodedToken = await auth.verifySessionCookie(sessionCookie, true);
        const followerId = decodedToken.uid;
        const { targetUserId } = validatedFields.data;

        await followUser(followerId, targetUserId);
        
        // Revalidate both users' profile pages
        revalidatePath(`/profile`);
        // We don't have the username, so we can't revalidate the target's profile page specifically
        // but this is a good pattern for when you do.
        
        return { error: null };
    } catch (error) {
        console.error("Error following user:", error);
        return { error: 'Failed to follow user.' };
    }
}


export async function handleUnfollowUser(prevState: FollowFormState, formData: FormData): Promise<FollowFormState> {
    const sessionCookie = cookies().get('session')?.value;
    if (!sessionCookie) {
        return { error: 'You must be logged in to unfollow users.' };
    }
     const validatedFields = followSchema.safeParse({
        targetUserId: formData.get('targetUserId'),
    });

    if (!validatedFields.success) {
        return { error: 'Invalid user to unfollow.' };
    }

    try {
        const decodedToken = await auth.verifySessionCookie(sessionCookie, true);
        const followerId = decodedToken.uid;
        const { targetUserId } = validatedFields.data;

        await unfollowUser(followerId, targetUserId);
        
        revalidatePath(`/profile`);

        return { error: null };
    } catch (error) {
        console.error("Error unfollowing user:", error);
        return { error: 'Failed to unfollow user.' };
    }
}
