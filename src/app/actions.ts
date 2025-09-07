
'use server';

import { z } from 'zod';
import type { UrgencyLevel, PostType } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { auth as adminAuth } from '@/lib/firebase-admin'; // Keep admin for other potential actions
import { followUser, unfollowUser, getUserProfileOnce, updateUserProfile, updateUsername } from '@/lib/user-service';
import { cookies } from 'next/headers';
import { addCommentToPost, createPost, toggleLike as toggleLikeInDb } from '@/lib/post-service';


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

type PostFormState = {
  message: string | null;
  error: string | null;
}

const createPostSchema = z.object({
  type: z.enum(['text', 'statement', 'blog']),
  content: z.string().min(1, 'Post content cannot be empty.'),
  title: z.string().optional(),
  mediaUrl: z.string().optional(),
  'pollOptions[]': z.array(z.string()).optional(),
});

export async function handleCreatePost(prevState: PostFormState, formData: FormData): Promise<PostFormState> {
    const sessionCookie = cookies().get('session')?.value;
    if (!sessionCookie) {
        return { message: null, error: 'You must be logged in to create a post.' };
    }

    const validatedFields = createPostSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return { message: null, error: 'Invalid form data.' };
    }

    try {
        const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
        const postData = {
            ...validatedFields.data,
            pollOptions: formData.getAll('pollOptions[]').filter(opt => typeof opt === 'string' && opt.trim() !== '') as string[] | undefined,
        };

        await createPost(decodedToken.uid, postData);

        revalidatePath('/'); // Revalidate the homepage feed
        return { message: 'Post created successfully!', error: null };
    } catch (error) {
        console.error("Error in create post action:", error);
        return { message: null, error: (error as Error).message || 'An unexpected error occurred.' };
    }
}


// --- LIKE ACTION ---
const toggleLikeSchema = z.object({
  postId: z.string(),
});

type LikeFormState = {
    error: string | null;
}

export async function handleToggleLike(prevState: LikeFormState, formData: FormData): Promise<LikeFormState> {
    const validatedFields = toggleLikeSchema.safeParse({
        postId: formData.get('postId'),
    });

    if (!validatedFields.success) {
        return { error: 'Invalid post ID.' };
    }
    
    try {
        const sessionCookie = cookies().get('session')?.value;
        if (!sessionCookie) {
            return { error: 'You must be logged in to like a post.' };
        }
        const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
        await toggleLikeInDb(validatedFields.data.postId, decodedToken.uid);
        revalidatePath('/');
        revalidatePath(`/post/${validatedFields.data.postId}`);
        return { error: null };
    } catch (error) {
        console.error("Error toggling like:", error);
        return { error: 'Failed to toggle like.' };
    }
}

// --- COMMENT CREATION ---
const addCommentSchema = z.object({
    postId: z.string(),
    content: z.string().min(1),
});

type CommentFormState = {
    message: string | null;
    error: string | null;
}

export async function handleAddComment(prevState: CommentFormState, formData: FormData): Promise<CommentFormState> {
    const sessionCookie = cookies().get('session')?.value;
    if (!sessionCookie) {
        return { message: null, error: 'You must be logged in to comment.' };
    }
    
    const validatedFields = addCommentSchema.safeParse(Object.fromEntries(formData.entries()));

     if (!validatedFields.success) {
        return { message: null, error: 'Comment cannot be empty.' };
    }

    try {
        const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
        await addCommentToPost(decodedToken.uid, validatedFields.data.postId, validatedFields.data.content);
        revalidatePath(`/post/${validatedFields.data.postId}`);
        return { message: "Comment posted!", error: null };
    } catch (error) {
        console.error("Error adding comment:", error);
        return { message: null, error: 'Failed to add comment.' };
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
     const validatedFields = followSchema.safeParse({
        targetUserId: formData.get('targetUserId'),
    });
    const sessionCookie = cookies().get('session')?.value;
    const decodedToken = sessionCookie ? await adminAuth.verifySessionCookie(sessionCookie) : null;


    if (!decodedToken) {
        return { error: 'You must be logged in to follow users.' };
    }

    if (!validatedFields.success) {
        return { error: 'Invalid user to follow.' };
    }

    try {
        const followerId = decodedToken.uid;
        const { targetUserId } = validatedFields.data;
        const targetUser = await getUserProfileOnce(targetUserId);

        await followUser(followerId, targetUserId);
        
        revalidatePath(`/profile/${targetUser?.username}`);
        revalidatePath(`/profile`);
        
        return { error: null };
    } catch (error) {
        console.error("Error following user:", error);
        return { error: 'Failed to follow user.' };
    }
}


export async function handleUnfollowUser(prevState: FollowFormState, formData: FormData): Promise<FollowFormState> {
     const validatedFields = followSchema.safeParse({
        targetUserId: formData.get('targetUserId'),
    });
    
    const sessionCookie = cookies().get('session')?.value;
    const decodedToken = sessionCookie ? await adminAuth.verifySessionCookie(sessionCookie) : null;

    if (!decodedToken) {
        return { error: 'You must be logged in to unfollow users.' };
    }

    if (!validatedFields.success) {
        return { error: 'Invalid user to unfollow.' };
    }

    try {
        const followerId = decodedToken.uid;
        const { targetUserId } = validatedFields.data;
        const targetUser = await getUserProfileOnce(targetUserId);

        await unfollowUser(followerId, targetUserId);
        
        revalidatePath(`/profile/${targetUser?.username}`);
        revalidatePath(`/profile`);


        return { error: null };
    } catch (error) {
        console.error("Error unfollowing user:", error);
        return { error: 'Failed to unfollow user.' };
    }
}

// --- PROFILE UPDATE ---

type ProfileFormState = {
    message: string | null;
    error: string | null;
}

const updateProfileSchema = z.object({
    uid: z.string(),
    displayName: z.string().optional(),
    username: z.string().optional(),
    bio: z.string().optional(),
    theme: z.string().optional(),
})

export async function handleUpdateProfile(prevState: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
    const validatedFields = updateProfileSchema.safeParse({
        uid: formData.get('uid'),
        displayName: formData.get('displayName'),
        username: formData.get('username'),
        bio: formData.get('bio'),
        theme: formData.get('theme'),
    });

    if (!validatedFields.success) {
        return { message: null, error: 'Invalid profile data.' };
    }

    try {
        await updateUserProfile(validatedFields.data.uid, validatedFields.data);
        revalidatePath('/profile');
        revalidatePath(`/profile/${validatedFields.data.username}`);
        return { message: 'Profile updated successfully!', error: null };
    } catch (error) {
        console.error("Error updating profile:", error);
        return { message: null, error: 'Failed to update profile.' };
    }
}


const updateUsernameSchema = z.object({
  uid: z.string().min(1, 'User ID is missing.'),
  newUsername: z.string().min(1, 'New username cannot be empty.'),
});

type UsernameFormState = {
    message: string | null;
    error: string | null;
};

export async function handleUpdateUsername(prevState: UsernameFormState, formData: FormData): Promise<UsernameFormState> {
    const validatedFields = updateUsernameSchema.safeParse({
        uid: formData.get('uid'),
        newUsername: formData.get('newUsername'),
    });

     if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return { message: null, error: 'Invalid data submitted.' };
    }
    
    const sessionCookie = cookies().get('session')?.value;
    if (!sessionCookie) {
        return { message: null, error: 'You must be logged in to change your username.' };
    }
    
    try {
        const decodedToken = await adminAuth.verifySessionCookie(sessionCookie);
        if (decodedToken.uid !== validatedFields.data.uid) {
            return { message: null, error: "Authorization failed." }
        }

        const { uid, newUsername } = validatedFields.data;
        const profile = await getUserProfileOnce(uid);

        await updateUsername(uid, newUsername);

        revalidatePath('/profile');
        if (profile?.username) {
            revalidatePath(`/profile/${profile.username}`); // Invalidate old profile path
        }
        revalidatePath(`/profile/${newUsername}`); // Invalidate new profile path
        
        return { message: 'Username updated successfully!', error: null };
    } catch (error: any) {
        console.error("Error updating username:", error);
        return { message: null, error: error.message || 'Failed to update username.' };
    }
}
