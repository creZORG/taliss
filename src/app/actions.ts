
'use server';

import { z } from 'zod';
import type { UrgencyLevel } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { followUser, unfollowUser, getUserProfileOnce, updateUserProfile, updateUsername, approveFollowRequest, declineFollowRequest, toggleBookmark, toggleUserVerified, toggleUserPremium } from '@/lib/user-service';
import { addCommentToPost, createPost, toggleLike as toggleLikeInDb, getPostById, archivePost, createThread, toggleAnnouncement, saveMediaToVault, deletePost } from '@/lib/post-service';
import { createNotification } from '@/lib/notification-service';
import { createTribe, joinTribe, leaveTribe, promoteMemberToElder } from '@/lib/tribe-service';
import { joinRandomChatQueue, leaveRandomChatQueue } from '@/lib/random-chat-service';
import { logActivity } from '@/lib/activity-log-service';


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

// --- POST CREATION & ACTIONS ---

type PostFormState = {
  message: string | null;
  error: string | null;
}

const createPostSchema = z.object({
  uid: z.string().min(1, 'User ID is missing.'),
  type: z.enum(['text', 'statement', 'blog', 'poll', 'video', 'fire']),
  content: z.string().min(1, 'Post content cannot be empty.'),
  title: z.string().optional(),
  mediaUrl: z.string().optional(),
  tribeId: z.string().optional(),
  isAnnouncement: z.boolean().optional(),
});

export async function handleCreatePost(prevState: PostFormState, formData: FormData): Promise<PostFormState> {
    const rawData = Object.fromEntries(formData.entries());
    const uid = formData.get('uid') as string;

    if (!uid) {
        return { message: null, error: 'You must be logged in to create a post.' };
    }
    
    const validatedFields = createPostSchema.safeParse({
        ...rawData,
        isAnnouncement: rawData.isAnnouncement === 'true',
    });

    if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return { message: null, error: 'Invalid form data.' };
    }

    try {
        const postData = {
            ...validatedFields.data,
            pollOptions: formData.getAll('pollOptions[]').filter(opt => typeof opt === 'string' && opt.trim() !== '') as string[] | undefined,
        };

        const newPostId = await createPost(validatedFields.data.uid, postData);

        await logActivity(uid, {
          actionType: 'CREATE_POST',
          entityType: 'post',
          entityId: newPostId,
          context: {
            postType: postData.type,
            characterCount: postData.content.length,
            hasMedia: !!postData.mediaUrl,
            tribeId: postData.tribeId || null
          }
        });

        revalidatePath('/'); // Revalidate the homepage feed
        if (postData.tribeId) {
            revalidatePath(`/tribes/${postData.tribeId}`);
        }
        return { message: 'Post created successfully!', error: null };
    } catch (error) {
        console.error("Error in create post action:", error);
        return { message: null, error: (error as Error).message || 'An unexpected error occurred.' };
    }
}

const createThreadSchema = z.object({
  uid: z.string().min(1, 'User ID is missing.'),
  type: z.enum(['text', 'statement', 'blog', 'poll', 'video']),
  content: z.string().min(1, 'Post content cannot be empty.'),
  title: z.string().optional(),
  mediaUrl: z.string().optional(),
  tribeId: z.string().optional(),
});


export async function handleCreateThread(prevState: PostFormState, formData: FormData): Promise<PostFormState> {
    const rawData = Object.fromEntries(formData.entries());
    const uid = formData.get('uid') as string;

    if (!uid) {
        return { message: null, error: 'You must be logged in to create a post.' };
    }
    
    const validatedFields = createThreadSchema.safeParse(rawData);

    if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return { message: null, error: 'Invalid form data for thread.' };
    }

    try {
        const threadId = await createThread(uid, validatedFields.data);

        await logActivity(uid, {
            actionType: 'CREATE_THREAD',
            entityType: 'thread',
            entityId: threadId,
            context: {
                characterCount: validatedFields.data.content.length,
                tribeId: validatedFields.data.tribeId || null,
            }
        });

        revalidatePath('/'); // Revalidate the homepage feed
        if (validatedFields.data.tribeId) {
            revalidatePath(`/tribes/${validatedFields.data.tribeId}`);
        }
        return { message: 'Thread created successfully!', error: null };
    } catch (error) {
        console.error("Error in create thread action:", error);
        return { message: null, error: (error as Error).message || 'An unexpected error occurred.' };
    }
}

const deletePostSchema = z.object({
  postId: z.string().min(1),
  authorUid: z.string().min(1),
  currentUserId: z.string().min(1),
});

type DeletePostState = {
  message?: string;
  error?: string;
}

export async function handleDeletePost(prevState: DeletePostState, formData: FormData): Promise<DeletePostState> {
    const validated = deletePostSchema.safeParse(Object.fromEntries(formData));

    if (!validated.success) {
        console.error(validated.error);
        return { error: 'Invalid data provided.' };
    }
    
    const { postId, authorUid, currentUserId } = validated.data;

    if (authorUid !== currentUserId) {
        return { error: 'You are not authorized to delete this post.' };
    }

    try {
        await deletePost(postId, authorUid);

        await logActivity(currentUserId, {
            actionType: 'DELETE_POST',
            entityType: 'post',
            entityId: postId,
        });

        revalidatePath('/');
        return { message: 'Post deleted successfully.' };
    } catch (error: any) {
        console.error("Error deleting post:", error);
        return { error: error.message || 'Failed to delete post.' };
    }
}

// --- LIKE ACTION ---
const toggleLikeSchema = z.object({
  postId: z.string(),
  userId: z.string().min(1),
  commentId: z.string().optional(), // Add commentId for liking comments
});

type LikeFormState = {
    error: string | null;
}

export async function handleToggleLike(prevState: LikeFormState, formData: FormData): Promise<LikeFormState> {
    const validatedFields = toggleLikeSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return { error: 'Invalid data.' };
    }
    
    try {
        const { postId, userId, commentId } = validatedFields.data;
        const { wasLiked } = await toggleLikeInDb(postId, userId, commentId);

        if (wasLiked) {
            await logActivity(userId, {
                actionType: 'LIKE',
                entityType: commentId ? 'comment' : 'post',
                entityId: commentId || postId,
            });
        }
        
        // Send notification only when a post/comment is liked, not unliked
        if (wasLiked) {
            if (commentId) {
                // TODO: Notify comment author
            } else {
                 const post = await getPostById(postId);
                 const liker = await getUserProfileOnce(userId);
                // Don't notify if you like your own post
                if (post && liker && post.author.uid !== userId) {
                     await createNotification({
                        recipientUid: post.author.uid,
                        actorUid: userId,
                        type: 'like',
                        entityId: postId,
                        entityUrl: `/post/${postId}`,
                    });
                }
            }
        }
        
        if (commentId) {
            revalidatePath(`/post/${postId}`);
        } else {
            revalidatePath('/');
            revalidatePath(`/post/${postId}`);
        }
        return { error: null };
    } catch (error) {
        console.error("Error toggling like:", error);
        return { error: 'Failed to toggle like.' };
    }
}

// --- BOOKMARK ACTION ---
const toggleBookmarkSchema = z.object({
  postId: z.string(),
  userId: z.string().min(1),
});

type BookmarkFormState = {
    error: string | null;
    message?: string;
}

export async function handleToggleBookmark(prevState: BookmarkFormState, formData: FormData): Promise<BookmarkFormState> {
    const validatedFields = toggleBookmarkSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return { error: 'Invalid data.' };
    }

    try {
        const { postId, userId } = validatedFields.data;
        const { wasBookmarked } = await toggleBookmark(userId, postId);

        await logActivity(userId, {
            actionType: wasBookmarked ? 'ADD_BOOKMARK' : 'REMOVE_BOOKMARK',
            entityType: 'post',
            entityId: postId,
        });
        
        revalidatePath('/'); // Revalidate relevant paths
        revalidatePath(`/post/${postId}`);
        revalidatePath(`/profile`);
        revalidatePath(`/bookmarks`);

        return { error: null, message: wasBookmarked ? 'Bookmarked!' : 'Removed from Bookmarks.' };
    } catch (error) {
        console.error("Error toggling bookmark:", error);
        return { error: 'Failed to update Bookmarks.' };
    }
}


// --- SAVE TO VAULT ACTION ---
const saveToVaultSchema = z.object({
  userId: z.string().min(1),
  mediaUrl: z.string().url(),
  mediaType: z.enum(['image', 'video']),
  category: z.string().optional(),
  note: z.string().optional(),
});

type VaultFormState = {
    error: string | null;
    message?: string;
}

export async function handleSaveToVault(prevState: VaultFormState, formData: FormData): Promise<VaultFormState> {
    const validatedFields = saveToVaultSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return { error: 'Invalid data.' };
    }

    try {
        const { userId, mediaUrl, mediaType, category, note } = validatedFields.data;
        await saveMediaToVault(userId, mediaUrl, mediaType, category, note);
        
        await logActivity(userId, {
            actionType: 'SAVE_TO_VAULT',
            entityType: mediaType,
            entityId: mediaUrl, // Using URL as a unique identifier
        });

        revalidatePath('/vault');
        return { error: null, message: 'Saved to Vault.' };
    } catch (error) {
        console.error("Error saving to vault:", error);
        return { error: 'Failed to save to Vault.' };
    }
}


// --- COMMENT CREATION ---
const addCommentSchema = z.object({
    uid: z.string().min(1, 'User ID is missing.'),
    postId: z.string(),
    content: z.string().min(1),
    parentId: z.string().optional(), // For threaded replies
});

type CommentFormState = {
    message: string | null;
    error: string | null;
}

export async function handleAddComment(prevState: CommentFormState, formData: FormData): Promise<CommentFormState> {
    const uid = formData.get('uid') as string;
    if (!uid) {
        return { message: null, error: 'You must be logged in to comment.' };
    }

    const validatedFields = addCommentSchema.safeParse(Object.fromEntries(formData.entries()));

     if (!validatedFields.success) {
        return { message: null, error: 'Comment cannot be empty.' };
    }

    try {
        const { postId, content, parentId } = validatedFields.data;
        const newCommentId = await addCommentToPost(uid, postId, content, parentId);

        await logActivity(uid, {
            actionType: parentId ? 'REPLY_TO_COMMENT' : 'CREATE_COMMENT',
            entityType: 'comment',
            entityId: newCommentId,
            context: {
                postId: postId,
                parentId: parentId || null
            }
        });
        
        // Create notification for the post author
        const post = await getPostById(postId);
        if (post && post.author.uid !== uid) {
            await createNotification({
                recipientUid: post.author.uid,
                actorUid: uid,
                type: 'comment',
                entityId: postId,
                entityUrl: `/post/${postId}`,
            });
        }
        // TODO: Also notify parent comment author if it's a reply

        revalidatePath(`/post/${postId}`);
        return { message: "Comment posted!", error: null };
    } catch (error) {
        console.error("Error adding comment:", error);
        return { message: null, error: 'Failed to add comment.' };
    }
}

// --- FOLLOW ACTIONS ---

const followSchema = z.object({
  followerId: z.string().min(1),
  targetUserId: z.string().min(1),
});

type FollowFormState = {
    error: string | null;
}

export async function handleFollowUser(prevState: FollowFormState, formData: FormData): Promise<FollowFormState> {
    const validatedFields = followSchema.safeParse(Object.fromEntries(formData));

    if (!validatedFields.success) {
        console.error("Follow validation failed:", validatedFields.error.flatten().fieldErrors);
        return { error: 'Invalid user to follow.' };
    }

    try {
        const { followerId, targetUserId } = validatedFields.data;
        const targetUser = await getUserProfileOnce(targetUserId);

        if (!targetUser) {
            return { error: 'Target user not found.' };
        }

        const { isPending } = await followUser(followerId, targetUserId);

        await logActivity(followerId, {
            actionType: isPending ? 'REQUEST_FOLLOW' : 'FOLLOW_USER',
            entityType: 'user',
            entityId: targetUserId,
        });

        revalidatePath(`/profile/${targetUser.username}`);
        revalidatePath(`/profile`);
        
        return { error: null };
    } catch (error) {
        console.error("Error following user:", error);
        return { error: 'Failed to follow user.' };
    }
}


export async function handleUnfollowUser(prevState: FollowFormState, formData: FormData): Promise<FollowFormState> {
    const validatedFields = followSchema.safeParse(Object.fromEntries(formData));
    
    if (!validatedFields.success) {
         console.error("Unfollow validation failed:", validatedFields.error.flatten().fieldErrors);
        return { error: 'Invalid user to unfollow.' };
    }

    try {
        const { followerId, targetUserId } = validatedFields.data;
        const targetUser = await getUserProfileOnce(targetUserId);

        if (!targetUser) {
            return { error: 'Target user not found.' };
        }

        await unfollowUser(followerId, targetUserId);

        await logActivity(followerId, {
            actionType: 'UNFOLLOW_USER',
            entityType: 'user',
            entityId: targetUserId,
        });
        
        revalidatePath(`/profile/${targetUser.username}`);
        revalidatePath(`/profile`);


        return { error: null };
    } catch (error) {
        console.error("Error unfollowing user:", error);
        return { error: 'Failed to unfollow user.' };
    }
}

// -- FOLLOW REQUEST ACTIONS --
const followRequestSchema = z.object({
    requesterId: z.string().min(1),
    targetUserId: z.string().min(1),
})

type FollowRequestState = { error: string | null }

export async function handleApproveFollowRequest(prevState: FollowRequestState, formData: FormData): Promise<FollowRequestState> {
    const validatedFields = followRequestSchema.safeParse(Object.fromEntries(formData));
    if (!validatedFields.success) {
        return { error: 'Invalid data' };
    }

    try {
        const { requesterId, targetUserId } = validatedFields.data;
        await approveFollowRequest(requesterId, targetUserId);

        await logActivity(targetUserId, {
            actionType: 'APPROVE_FOLLOW_REQUEST',
            entityType: 'user',
            entityId: requesterId,
        });

        // Revalidating the target user's (your own) notifications will happen automatically via listener
        return { error: null };
    } catch(e) {
        console.error(e);
        return { error: "Failed to approve request." };
    }
}

export async function handleDeclineFollowRequest(prevState: FollowRequestState, formData: FormData): Promise<FollowRequestState> {
    const validatedFields = followRequestSchema.safeParse(Object.fromEntries(formData));
    if (!validatedFields.success) {
        return { error: 'Invalid data' };
    }

    try {
        const { requesterId, targetUserId } = validatedFields.data;
        await declineFollowRequest(requesterId, targetUserId);

        await logActivity(targetUserId, {
            actionType: 'DECLINE_FOLLOW_REQUEST',
            entityType: 'user',
            entityId: requesterId,
        });

        return { error: null };
    } catch(e) {
        console.error(e);
        return { error: "Failed to decline request." };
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
    location: z.string().optional(),
    website: z.string().optional(),
    country: z.string().optional(),
    countryCode: z.string().optional(),
})

export async function handleUpdateProfile(prevState: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
    const validatedFields = updateProfileSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return { message: null, error: 'Invalid profile data.' };
    }

    try {
        await updateUserProfile(validatedFields.data.uid, validatedFields.data);

        await logActivity(validatedFields.data.uid, {
            actionType: 'UPDATE_PROFILE',
            entityType: 'user',
            entityId: validatedFields.data.uid,
        });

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
    const uid = formData.get('uid') as string;
    if (!uid) {
        return { message: null, error: 'You must be logged in.' };
    }
    
    const validatedFields = updateUsernameSchema.safeParse({
        uid: uid,
        newUsername: formData.get('newUsername'),
    });

     if (!validatedFields.success) {
        console.error(validatedFields.error.flatten().fieldErrors);
        return { message: null, error: 'Invalid data submitted.' };
    }
    
    try {
        const { uid, newUsername } = validatedFields.data;
        const profile = await getUserProfileOnce(uid);

        await updateUsername(uid, newUsername);

        await logActivity(uid, {
            actionType: 'UPDATE_USERNAME',
            entityType: 'user',
            entityId: uid,
            context: {
                oldUsername: profile?.username,
                newUsername: newUsername
            }
        });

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

// --- TRIBE ACTIONS ---
const createTribeSchema = z.object({
    uid: z.string().min(1, 'User ID is missing.'),
    name: z.string().min(3, 'Tribe name must be at least 3 characters.'),
    emblem: z.string().min(1, 'Please select an emblem.'),
    privacy: z.enum(['public', 'private']),
    motto: z.string().min(10, 'Motto must be at least 10 characters.').max(200),
    rules: z.string().min(10, 'Rules must be at least 10 characters.'),
    category: z.string().min(1, 'Please select a category.'),
    bannerUrl: z.string().url().optional().or(z.literal('')),
    totemIcon: z.string().min(1, 'Please select a totem.'),
});

type CreateTribeFormState = {
    message: string | null;
    error: string | null;
}

export async function handleCreateTribe(prevState: CreateTribeFormState, formData: FormData): Promise<CreateTribeFormState> {
    const uid = formData.get('uid') as string;
    if (!uid) {
        return { message: null, error: 'You must be logged in to create a tribe.' };
    }

    const validatedFields = createTribeSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        const errors = validatedFields.error.flatten().fieldErrors;
        const errorMessage = Object.values(errors).flat().join(', ');
        return { message: null, error: errorMessage || 'Invalid form data.' };
    }
    
    try {
        const newTribeId = await createTribe({
            chiefUid: uid,
            name: validatedFields.data.name,
            emblem: validatedFields.data.emblem,
            privacy: validatedFields.data.privacy,
            motto: validatedFields.data.motto,
            rules: validatedFields.data.rules,
            category: validatedFields.data.category,
            bannerUrl: validatedFields.data.bannerUrl,
            totemIcon: validatedFields.data.totemIcon
        });

        await logActivity(uid, {
            actionType: 'CREATE_TRIBE',
            entityType: 'tribe',
            entityId: newTribeId,
            context: {
                name: validatedFields.data.name,
                privacy: validatedFields.data.privacy,
            }
        });
        
        revalidatePath('/discover');
        revalidatePath('/tribes/create');
        return { message: `Tribe '${validatedFields.data.name}' created successfully!`, error: null };

    } catch (error: any) {
        console.error("Error creating tribe:", error);
        return { message: null, error: error.message || 'Failed to create tribe.' };
    }
}

type TribeActionState = {
  message: string | null;
  error: string | null;
}

const tribeActionSchema = z.object({
    uid: z.string().min(1, 'User ID is missing.'),
    tribeId: z.string().min(1, 'Tribe ID is missing.'),
});

export async function handleJoinTribe(prevState: TribeActionState, formData: FormData): Promise<TribeActionState> {
    const validatedFields = tribeActionSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!validatedFields.success) {
        return { message: null, error: 'Invalid data provided.' };
    }
    try {
        await joinTribe(validatedFields.data.uid, validatedFields.data.tribeId);

        await logActivity(validatedFields.data.uid, {
            actionType: 'JOIN_TRIBE',
            entityType: 'tribe',
            entityId: validatedFields.data.tribeId,
        });

        revalidatePath('/discover');
        revalidatePath(`/tribes/${validatedFields.data.tribeId}`);
        return { message: 'Successfully joined tribe!', error: null };
    } catch(e: any) {
        console.error(e);
        return { message: null, error: e.message || 'Failed to join tribe.' };
    }
}

export async function handleLeaveTribe(prevState: TribeActionState, formData: FormData): Promise<TribeActionState> {
    const validatedFields = tribeActionSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!validatedFields.success) {
        return { message: null, error: 'Invalid data provided.' };
    }
    try {
        await leaveTribe(validatedFields.data.uid, validatedFields.data.tribeId);

        await logActivity(validatedFields.data.uid, {
            actionType: 'LEAVE_TRIBE',
            entityType: 'tribe',
            entityId: validatedFields.data.tribeId,
        });

        revalidatePath('/discover');
        revalidatePath(`/tribes/${validatedFields.data.tribeId}`);
        return { message: 'Successfully left tribe.', error: null };
    } catch(e: any) {
        console.error(e);
        return { message: null, error: e.message || 'Failed to leave tribe.' };
    }
}

const promoteToElderSchema = z.object({
    tribeId: z.string().min(1),
    memberUid: z.string().min(1),
    role: z.string(), // 'elder' or 'member'
});

export async function handlePromoteToElder(prevState: TribeActionState, formData: FormData): Promise<TribeActionState> {
    const validatedFields = promoteToElderSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!validatedFields.success) {
        console.log(validatedFields.error);
        return { message: null, error: 'Invalid data provided.' };
    }
    try {
        const { tribeId, memberUid, role } = validatedFields.data;
        const newRole = role === 'elder' ? 'elder' : 'member'; // Sanitize
        await promoteMemberToElder(tribeId, memberUid, newRole);
        revalidatePath(`/tribes/${validatedFields.data.tribeId}`);
        return { message: 'Member role updated!', error: null };
    } catch (e: any) {
        console.error(e);
        return { message: null, error: e.message || 'Failed to promote member.' };
    }
}

const archivePostSchema = z.object({
    postId: z.string().min(1),
    tribeId: z.string().min(1),
});

export async function handleArchivePost(prevState: TribeActionState, formData: FormData): Promise<TribeActionState> {
    const validatedFields = archivePostSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!validatedFields.success) {
        return { message: null, error: 'Invalid data provided.' };
    }

    try {
        await archivePost(validatedFields.data.postId);
        revalidatePath(`/tribes/${validatedFields.data.tribeId}`);
        return { message: 'Post archived successfully!', error: null };
    } catch(e: any) {
        console.error("Error archiving post:", e);
        return { message: null, error: e.message || 'Failed to archive post.' };
    }
}

const toggleAnnouncementSchema = z.object({
    postId: z.string().min(1),
    tribeId: z.string().min(1),
    isCurrentlyAnnouncement: z.string(), // 'true' or 'false'
});

export async function handleToggleAnnouncement(prevState: TribeActionState, formData: FormData): Promise<TribeActionState> {
    const validatedFields = toggleAnnouncementSchema.safeParse(Object.fromEntries(formData.entries()));
    if (!validatedFields.success) {
        return { message: null, error: 'Invalid data provided.' };
    }

    try {
        const { postId, tribeId, isCurrentlyAnnouncement } = validatedFields.data;
        const makeAnnouncement = isCurrentlyAnnouncement !== 'true'; // Toggle the state
        await toggleAnnouncement(postId, makeAnnouncement);

        revalidatePath(`/tribes/${tribeId}/admin`);
        revalidatePath(`/tribes/${tribeId}`);

        return { message: `Post ${makeAnnouncement ? 'promoted' : 'demoted'} successfully!`, error: null };
    } catch (e: any) {
        console.error("Error toggling announcement:", e);
        return { message: null, error: e.message || 'Failed to toggle announcement.' };
    }
}

// --- RANDOM CHAT ACTIONS ---
type RandomChatState = {
    message: string | null;
    error: string | null;
}

const randomChatSchema = z.object({
  uid: z.string().min(1, 'User ID is missing.'),
  age: z.string().min(1, 'Age is required'),
  gender: z.string().min(1, 'Gender is required'),
  country: z.string().min(1, 'Country is required'),
});


export async function handleJoinRandomChatQueue(prevState: RandomChatState, formData: FormData): Promise<RandomChatState> {
    const validatedFields = randomChatSchema.safeParse(Object.fromEntries(formData));

    if (!validatedFields.success) {
        return { message: null, error: 'Invalid data provided.' };
    }
    try {
        await joinRandomChatQueue({
            uid: validatedFields.data.uid,
            age: parseInt(validatedFields.data.age),
            gender: validatedFields.data.gender,
            country: validatedFields.data.country,
        });

        await logActivity(validatedFields.data.uid, {
            actionType: 'JOIN_RANDOM_CHAT_QUEUE',
            entityType: 'system',
            entityId: 'randomChat',
        });

        return { message: 'You have joined the queue.', error: null };
    } catch(e: any) {
        console.error(e);
        return { message: null, error: e.message || 'Failed to join queue.' };
    }
}

const leaveRandomChatSchema = z.object({
  uid: z.string().min(1, 'User ID is missing.'),
});

export async function handleLeaveRandomChatQueue(prevState: RandomChatState, formData: FormData): Promise<RandomChatState> {
    const validatedFields = leaveRandomChatSchema.safeParse(Object.fromEntries(formData));

    if (!validatedFields.success) {
        return { message: null, error: 'Invalid data provided.' };
    }

    try {
        await leaveRandomChatQueue(validatedFields.data.uid);

        await logActivity(validatedFields.data.uid, {
            actionType: 'LEAVE_RANDOM_CHAT_QUEUE',
            entityType: 'system',
            entityId: 'randomChat',
        });

        return { message: 'You have left the queue.', error: null };
    } catch(e: any) {
        console.error(e);
        return { message: null, error: e.message || 'Failed to leave queue.' };
    }
}

// --- ADMIN USER ACTIONS ---
type AdminActionState = {
    message: string | null;
    error: string | null;
};

const adminUserActionSchema = z.object({
    uid: z.string().min(1, 'User ID is missing.'),
});

export async function handleVerifyUser(prevState: AdminActionState, formData: FormData): Promise<AdminActionState> {
    const validated = adminUserActionSchema.safeParse(Object.fromEntries(formData));
    if (!validated.success) return { message: null, error: "Invalid data" };

    try {
        const wasVerified = await toggleUserVerified(validated.data.uid);
        revalidatePath('/admin/users');
        return { message: `User ${wasVerified ? 'verified' : 'un-verified'}.`, error: null };
    } catch(e: any) {
        return { message: null, error: e.message || "Failed to update user." };
    }
}

export async function handleTogglePremium(prevState: AdminActionState, formData: FormData): Promise<AdminActionState> {
     const validated = adminUserActionSchema.safeParse(Object.fromEntries(formData));
    if (!validated.success) return { message: null, error: "Invalid data" };

    try {
        const wasPremium = await toggleUserPremium(validated.data.uid);
        revalidatePath('/admin/users');
        return { message: `User premium status ${wasPremium ? 'granted' : 'revoked'}.`, error: null };
    } catch(e: any) {
        return { message: null, error: e.message || "Failed to update user." };
    }
}
    

      
