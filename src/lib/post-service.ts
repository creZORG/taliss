

import { db } from './firebase';
import { 
    collection, 
    addDoc, 
    getDocs, 
    getDoc, 
    doc, 
    serverTimestamp, 
    query, 
    orderBy, 
    limit,
    Timestamp,
    runTransaction,
    increment,
    arrayUnion,
    arrayRemove,
    where,
    onSnapshot,
    updateDoc,
    writeBatch,
    collectionGroup,
    deleteDoc
} from 'firebase/firestore';
import { getUserProfileOnce, UserProfile, getFollowing, getFollowers, getUserProfilesByIds } from './user-service';
import type { Post, Comment, PostType, Tribe, VaultItem } from './types';
import { getTribeById } from './tribe-service';


// Helper to fetch author info for a post
async function getAuthorForPost(authorUid: string): Promise<UserProfile> {
    // Use a placeholder for deleted or missing users
    const fallbackUser: UserProfile = {
        uid: 'unknown',
        displayName: 'Unknown User',
        username: 'unknown',
        photoURL: 'https://placehold.co/100x100/374151/FFFFFF?text=?',
        email: '',
    };
    if (!authorUid) {
        return fallbackUser;
    }
    const author = await getUserProfileOnce(authorUid);
    return author || fallbackUser;
}

type CreatePostData = {
    type: PostType;
    content: string;
    title?: string;
    linkUrl?: string;
    mediaUrl?: string;
    pollOptions?: string[];
    tribeId?: string;
    isAnnouncement?: boolean;
    threadId?: string;
}

// Create a new post
export const createPost = async (authorUid: string, data: CreatePostData) => {
    const profile = await getUserProfileOnce(authorUid);
    if (!profile) {
        throw new Error("User profile not found.");
    }
    
    await runTransaction(db, async (transaction) => {
        const postsCollectionRef = collection(db, 'posts');
        const newPostRef = doc(postsCollectionRef);
        let memberDoc;
        let memberRef;
        let tribe: Tribe | null = null;
        
        if (data.tribeId) {
            tribe = await getTribeById(data.tribeId);
            if (!tribe) {
                throw new Error("Tribe not found.");
            }
            memberRef = doc(db, 'tribes', data.tribeId, 'members', authorUid);
            memberDoc = await transaction.get(memberRef);
        }

        const characterLimit = profile.isPremium ? 3000 : 300;
        if (data.type !== 'blog' && data.content.length > characterLimit) {
            throw new Error(`Post content exceeds the character limit of ${characterLimit}. Create a thread or upgrade to Premium for longer posts.`);
        }
        
        // Automatically detect link in content
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const links = data.content.match(urlRegex);
        const linkUrl = data.linkUrl || (links ? links[0] : undefined);

        let isAnnouncement = false;
        if (data.isAnnouncement && tribe) {
            const userRole = tribe.roles[authorUid];
            if (userRole !== 'leader' && userRole !== 'elder') {
                throw new Error("You do not have permission to make an announcement in this tribe.");
            }
            isAnnouncement = true;
        }
        
        const postData: any = {
            authorUid,
            type: data.type,
            content: data.content,
            title: data.title || null,
            likeCount: 0,
            commentCount: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            linkUrl: linkUrl || null,
            mediaUrl: data.mediaUrl || null,
            likes: [],
            tribeId: data.tribeId || null,
            isArchived: false,
            isAnnouncement: isAnnouncement,
            threadId: data.threadId || null,
        };

        if (data.type === 'poll' && data.pollOptions && data.pollOptions.length > 0) {
            postData.pollOptions = data.pollOptions.map(option => ({
                option,
                votes: 0,
                voters: [],
            }));
        } else {
            postData.pollOptions = null;
        }

        // Write the new post
        transaction.set(newPostRef, postData);
        
        // If it's a tribe post, update the member's stats
        if (data.tribeId && memberRef && memberDoc?.exists()) {
            transaction.update(memberRef, {
                'stats.postCount': increment(1)
            });
        }
    });
};

// Generic post fetching function
const fetchPosts = async (q: any): Promise<Post[]> => {
    const querySnapshot = await getDocs(q);
    const posts: Post[] = await Promise.all(querySnapshot.docs.map(async (postDoc) => {
        const postData = postDoc.data();
        const author = await getAuthorForPost(postData.authorUid);

        let tribeData: Post['tribe'] | undefined;
        if (postData.tribeId) {
            const tribeRef = (await getDoc(doc(db, 'tribes', postData.tribeId)));
            if (tribeRef.exists()) {
                const data = tribeRef.data();
                tribeData = {
                    id: tribeRef.id,
                    name: data.name,
                    icon: data.icon,
                    totemIcon: data.totemIcon,
                    roles: data.roles,
                };
            }
        }
        
        return {
            id: postDoc.id,
            author,
            type: postData.type || 'text',
            content: postData.content,
            title: postData.title,
            likeCount: postData.likeCount,
            commentCount: postData.commentCount,
            createdAt: postData.createdAt as Timestamp,
            mediaUrl: postData.mediaUrl,
            linkUrl: postData.linkUrl,
            pollOptions: postData.pollOptions,
            likes: postData.likes || [],
            tribeId: postData.tribeId,
            tribe: tribeData,
            isPinned: postData.isPinned || false,
            isArchived: postData.isArchived || false,
            isAnnouncement: postData.isAnnouncement || false,
            threadId: postData.threadId || null,
            threadPostNumber: postData.threadPostNumber,
            threadTotalPosts: postData.threadTotalPosts,
        } as Post;
    }));
    return posts;
}


// Get a list of recent posts for "For You" feed
export const getPosts = async (postLimit = 20): Promise<Post[]> => {
    const postsCollectionRef = collection(db, 'posts');
    const q = query(postsCollectionRef, where('isArchived', '==', false), where('tribeId', '==', null), orderBy('createdAt', 'desc'), limit(postLimit));
    return fetchPosts(q);
};

// Get posts from a specific author
export const getPostsByAuthor = async(authorUid: string, postLimit = 20): Promise<Post[]> => {
    const postsCollectionRef = collection(db, 'posts');
    const q = query(
        postsCollectionRef,
        where('authorUid', '==', authorUid),
        where('isArchived', '==', false),
        orderBy('createdAt', 'desc'),
        limit(postLimit)
    );
    return fetchPosts(q);
}

// Get posts from users the current user is following
export const getFollowingPosts = async(userId: string, postLimit = 20): Promise<Post[]> => {
    const followingUids = await getFollowing(userId);
    if (followingUids.length === 0) {
        return [];
    }
    const postsCollectionRef = collection(db, 'posts');
    const q = query(postsCollectionRef, where('authorUid', 'in', followingUids), where('isArchived', '==', false), where('tribeId', '==', null), orderBy('createdAt', 'desc'), limit(postLimit));
    return fetchPosts(q);
}

// Get posts from friends (mutual follows)
export const getFriendsPosts = async(userId: string, postLimit = 20): Promise<Post[]> => {
    const following = await getFollowing(userId);
    const followers = await getFollowers(userId);

    const friendsUids = following.filter(uid => followers.includes(uid));

    if (friendsUids.length === 0) {
        return [];
    }

    const postsCollectionRef = collection(db, 'posts');
    const q = query(postsCollectionRef, where('authorUid', 'in', friendsUids), where('isArchived', '==', false), where('tribeId', '==', null), orderBy('createdAt', 'desc'), limit(postLimit));
    return fetchPosts(q);
}

// Get Fires from friends (mutual follows) from the last 24 hours
export const getFriendsFires = async (userId: string): Promise<Post[]> => {
    const following = await getFollowing(userId);
    const followers = await getFollowers(userId);
    const friendsUids = following.filter(uid => followers.includes(uid));

    if (friendsUids.length === 0) {
        return [];
    }

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const timestamp = Timestamp.fromDate(twentyFourHoursAgo);

    const postsCollectionRef = collection(db, 'posts');
    const q = query(
        postsCollectionRef,
        where('type', '==', 'fire'),
        where('authorUid', 'in', friendsUids),
        where('createdAt', '>=', timestamp),
        orderBy('createdAt', 'desc')
    );

    return fetchPosts(q);
};


// Get posts from a specific tribe
export const getPostsByTribe = async(tribeId: string, postLimit = 20): Promise<Post[]> => {
    const postsCollectionRef = collection(db, 'posts');
    const q = query(
        postsCollectionRef, 
        where('tribeId', '==', tribeId), 
        where('isArchived', '==', false),
        where('isAnnouncement', '==', false),
        orderBy('createdAt', 'desc'), 
        limit(postLimit)
    );
    return fetchPosts(q);
}

// Get announcements from a specific tribe
export const getAnnouncementsByTribe = async(tribeId: string, postLimit = 20): Promise<Post[]> => {
    const postsCollectionRef = collection(db, 'posts');
    const q = query(
        postsCollectionRef, 
        where('tribeId', '==', tribeId), 
        where('isAnnouncement', '==', true),
        orderBy('createdAt', 'desc'), 
        limit(postLimit)
    );
    return fetchPosts(q);
}


// Get archived posts from a specific tribe
export const getArchivedPostsByTribe = async(tribeId: string, postLimit = 20): Promise<Post[]> => {
    const postsCollectionRef = collection(db, 'posts');
    const q = query(
        postsCollectionRef, 
        where('tribeId', '==', tribeId), 
        where('isArchived', '==', true),
        orderBy('createdAt', 'desc'), 
        limit(postLimit)
    );
    return fetchPosts(q);
}


// Get a single post by its ID, checking for tribe privacy
export const getPostById = async (postId: string, currentUserId?: string): Promise<Post | null> => {
    const postDocRef = doc(db, 'posts', postId);
    const docSnap = await getDoc(postDocRef);

    if (!docSnap.exists()) {
        return null;
    }
    
    const postData = docSnap.data();
    
    let tribeDataForPost: Post['tribe'] | undefined;
    
    // If the post belongs to a tribe, check for privacy
    if (postData.tribeId) {
        const tribeRef = await getDoc(doc(db, 'tribes', postData.tribeId));
        if (tribeRef.exists()) {
            const tribeData = tribeRef.data() as Tribe;
             tribeDataForPost = {
                id: tribeRef.id,
                name: tribeData.name,
                icon: tribeData.icon,
                totemIcon: tribeData.totemIcon,
                roles: tribeData.roles,
            };

            if (tribeData.privacy === 'private') {
                // If the user is not logged in or not a member, deny access
                if (!currentUserId || !tribeData.members?.includes(currentUserId)) {
                    return null; // Don't return the post
                }
            }
        } else {
             // If tribe doesn't exist, treat post as orphaned and don't show it in a tribe context
             // But it could still be accessed directly if someone has the link.
        }
    }

    const author = await getAuthorForPost(postData.authorUid);

    return {
        id: docSnap.id,
        author,
        type: postData.type || 'text',
        content: postData.content,
        title: postData.title,
        likeCount: postData.likeCount,
        commentCount: postData.commentCount,
        createdAt: postData.createdAt as Timestamp,
        mediaUrl: postData.mediaUrl,
        linkUrl: postData.linkUrl,
        pollOptions: postData.pollOptions,
        likes: postData.likes || [],
        tribeId: postData.tribeId,
        tribe: tribeDataForPost,
        isPinned: postData.isPinned || false,
        isArchived: postData.isArchived || false,
        isAnnouncement: postData.isAnnouncement || false,
        threadId: postData.threadId || null,
        threadPostNumber: postData.threadPostNumber,
        threadTotalPosts: postData.threadTotalPosts,
    } as Post;
};

// Get multiple posts by their IDs
export const getPostsByIds = async (postIds: string[]): Promise<Post[]> => {
    if (postIds.length === 0) return [];
    
    // Firestore 'in' queries are limited to 30 items. We need to chunk the requests.
    const chunks = [];
    for (let i = 0; i < postIds.length; i += 30) {
        chunks.push(postIds.slice(i, i + 30));
    }

    const postPromises = chunks.map(chunk => {
        const postsRef = collection(db, 'posts');
        const q = query(postsRef, where('__name__', 'in', chunk));
        return fetchPosts(q);
    });

    const results = await Promise.all(postPromises);
    return results.flat();
};

// Get all posts in a thread
export const getThreadByPostId = async (postId: string): Promise<Post[]> => {
    const post = await getPostById(postId);
    if (!post?.threadId) {
        return post ? [post] : [];
    }

    const postsRef = collection(db, 'posts');
    const q = query(postsRef, where('threadId', '==', post.threadId), orderBy('createdAt', 'asc'));
    
    return fetchPosts(q);
};

// Toggle a like on a post or a comment
export const toggleLike = async (postId: string, userId: string, commentId?: string): Promise<{ wasLiked: boolean }> => {
    const postRef = doc(db, 'posts', postId);
    const docRef = commentId ? doc(postRef, 'comments', commentId) : postRef;

    let wasLiked = false;
    
    await runTransaction(db, async (transaction) => {
        const docSnap = await transaction.get(docRef);
        if (!docSnap.exists()) {
            throw new Error("Document does not exist!");
        }

        const data = docSnap.data();
        const postData = (await transaction.get(postRef)).data();
        const currentLikes = data.likes || [];
        const isLiked = currentLikes.includes(userId);
        
        let operation: 'like' | 'unlike';

        if (isLiked) {
            transaction.update(docRef, {
                likes: arrayRemove(userId),
                likeCount: increment(-1),
            });
            wasLiked = false;
            operation = 'unlike';
        } else {
            transaction.update(docRef, {
                likes: arrayUnion(userId),
                likeCount: increment(1),
            });
            wasLiked = true;
            operation = 'like';
        }

        // Update tribe member stats if it's a tribe post
        if (postData?.tribeId && !commentId) {
            const authorUid = postData.authorUid;
            const memberStatsRef = doc(db, 'tribes', postData.tribeId, 'members', authorUid);
            
            // We need to check if the member doc exists before trying to update
            const memberStatsDoc = await transaction.get(memberStatsRef);
            if (memberStatsDoc.exists()) {
                 transaction.update(memberStatsRef, {
                    'stats.likeCount': increment(operation === 'like' ? 1 : -1)
                });
            }
        }
    });

    return { wasLiked };
};


// Add a comment to a post
export const addCommentToPost = async (authorUid: string, postId: string, content: string, parentId?: string): Promise<void> => {
    const postDocRef = doc(db, 'posts', postId);
    const commentsCollectionRef = collection(postDocRef, 'comments');
    
    const newCommentData: any = {
        authorUid,
        content,
        postId,
        likeCount: 0,
        likes: [],
        createdAt: serverTimestamp(),
    };

    if (parentId) {
        newCommentData.parentId = parentId;
    }
    
    await runTransaction(db, async (transaction) => {
        // Add the new comment
        const newCommentRef = doc(commentsCollectionRef);
        transaction.set(newCommentRef, newCommentData);

        // Atomically increment the comment count on the post
        transaction.update(postDocRef, { commentCount: increment(1) });
    });
};

// Get all comments for a post with real-time updates
export const getCommentsForPost = (
    postId: string, 
    onUpdate: (comments: Comment[]) => void
): (() => void) => {
    const commentsCollectionRef = collection(db, 'posts', postId, 'comments');
    const q = query(commentsCollectionRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
        const comments: Comment[] = await Promise.all(
            querySnapshot.docs.map(async (docSnap) => {
                const commentData = docSnap.data();
                const author = await getAuthorForPost(commentData.authorUid);
                return {
                    id: docSnap.id,
                    author,
                    content: commentData.content,
                    createdAt: commentData.createdAt as Timestamp,
                    parentId: commentData.parentId,
                    likeCount: commentData.likeCount || 0,
                    likes: commentData.likes || [],
                } as Comment;
            })
        );
        onUpdate(comments);
    }, (error) => {
        console.error("Error fetching real-time comments:", error);
    });

    return unsubscribe;
}

// Archive a post within a tribe
export const archivePost = async (postId: string): Promise<void> => {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
        isArchived: true,
    });
};

// Create a thread from long content
export const createThread = async (authorUid: string, data: Omit<CreatePostData, 'content' | 'pollOptions'> & { content: string }) => {
    const content = data.content;
    const characterLimit = 300; // Standard character limit for each post in a thread
    const chunks = [];
    
    let remainingContent = content;
    while(remainingContent.length > 0) {
        let chunk = remainingContent.substring(0, characterLimit);
        // Try to not cut words in half
        if (remainingContent.length > characterLimit) {
            const lastSpace = chunk.lastIndexOf(' ');
            if (lastSpace > -1) {
                chunk = chunk.substring(0, lastSpace);
            }
        }
        chunks.push(chunk);
        remainingContent = remainingContent.substring(chunk.length).trim();
    }
    
    if (chunks.length === 0) {
        throw new Error("Content is empty.");
    }
    
    const postsCollectionRef = collection(db, 'posts');
    const batch = writeBatch(db);
    const mainPostRef = doc(postsCollectionRef);
    const threadId = mainPostRef.id;

    for (let i = 0; i < chunks.length; i++) {
        const postRef = i === 0 ? mainPostRef : doc(postsCollectionRef);
        
        // Base data for any post in the thread
        const postData: any = {
            ...data,
            authorUid,
            content: chunks[i],
            threadId,
            threadPostNumber: i + 1,
            threadTotalPosts: chunks.length,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            likeCount: 0,
            commentCount: 0,
            likes: [],
        };
        
        // Add mediaUrl only to the first post in the thread
        if (i === 0 && data.mediaUrl) {
            postData.mediaUrl = data.mediaUrl;
        } else {
            postData.mediaUrl = null;
        }

        batch.set(postRef, postData);
    }
    
    await batch.commit();
}


export const toggleAnnouncement = async (postId: string, makeAnnouncement: boolean): Promise<void> => {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
        isAnnouncement: makeAnnouncement,
    });
};

// --- Vault Service Logic ---

// Save media to a user's vault
export const saveMediaToVault = async (userId: string, mediaUrl: string, mediaType: 'image' | 'video', category?: string, note?: string) => {
    const vaultRef = collection(db, 'users', userId, 'vault');
    const vaultItem: Omit<VaultItem, 'id'> = {
        mediaUrl,
        type: mediaType,
        category: category || 'Uncategorized',
        note: note || '',
        savedAt: serverTimestamp() as Timestamp,
    };
    await addDoc(vaultRef, vaultItem);
};

// Get a user's vault items with real-time updates
export const getVaultItems = (userId: string, onUpdate: (items: VaultItem[]) => void): (() => void) => {
    const vaultRef = collection(db, 'users', userId, 'vault');
    const q = query(vaultRef, orderBy('savedAt', 'desc'));
    
    return onSnapshot(q, (querySnapshot) => {
        const items = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as VaultItem));
        onUpdate(items);
    }, (error) => {
        console.error("Error fetching vault items: ", error);
        onUpdate([]);
    });
};

// Delete a post and all its related data (comments, likes on comments, etc.)
export const deletePost = async (postId: string, authorUid: string): Promise<void> => {
    const postRef = doc(db, 'posts', postId);
    
    // In a real application, you would also want to handle deleting associated media from storage.
    // Also, if the post has comments, those should be deleted too. This can get complex
    // and is a great use case for a Firebase Cloud Function that triggers on post deletion.
    
    // For now, we will just delete the post document.
    const postDoc = await getDoc(postRef);
    if (!postDoc.exists() || postDoc.data()?.authorUid !== authorUid) {
        throw new Error("Post not found or you don't have permission to delete it.");
    }
    
    await deleteDoc(postRef);
    
    // We should also decrement the user's post count if they are in a tribe
    const postData = postDoc.data();
    if (postData.tribeId) {
        const memberRef = doc(db, 'tribes', postData.tribeId, 'members', authorUid);
        const memberDoc = await getDoc(memberRef);
        if (memberDoc.exists()) {
            await updateDoc(memberRef, {
                'stats.postCount': increment(-1)
            });
        }
    }
};
    
