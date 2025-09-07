
'use server';

import { z } from 'zod';
import type { UrgencyLevel, PostType } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { auth as adminAuth } from '@/lib/firebase-admin'; // Keep admin for other potential actions
import { followUser, unfollowUser, getUserProfileOnce } from '@/lib/user-service';
import { cookies } from 'next/headers';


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

export async function handleCreatePost(prevState: PostFormState, formData: FormData): Promise<PostFormState> {
  // Server action is now primarily a trigger for revalidation.
  // The actual post creation logic is in `post-service` and called from the client component.
  // The client-side function `createPost` already ensures the user is logged in.
  try {
    revalidatePath('/'); // Revalidate the homepage feed
    return { message: 'Post created successfully!', error: null };
  } catch (error) {
    console.error("Error in create post action:", error);
    return { message: null, error: 'An unexpected error occurred while revalidating the feed.' };
  }
}

// --- COMMENT CREATION ---

const createCommentSchema = z.object({
    postId: z.string(),
});

type CommentFormState = {
    error: string | null;
}

export async function handleAddComment(prevState: CommentFormState, formData: FormData): Promise<CommentFormState> {
    const validatedFields = createCommentSchema.safeParse({
        postId: formData.get('postId'),
    });

    if (!validatedFields.success) {
        return { error: 'Invalid comment data.' };
    }
     // The client-side function `addCommentToPost` already ensures the user is logged in.
    try {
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

        await unfollowUser(followerId, targetUserId);
        
        revalidatePath(`/profile`);
        revalidatePath(`/profile/${targetUserId}`);

        return { error: null };
    } catch (error) {
        console.error("Error unfollowing user:", error);
        return { error: 'Failed to unfollow user.' };
    }
}
