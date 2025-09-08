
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
    updateDoc
} from 'firebase/firestore';
import { getUserProfileOnce, UserProfile, getFollowing, getFollowers, getUserProfilesByIds } from './user-service';
import type { Post, Comment, PostType, Tribe } from './types';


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
}

// Create a new post
export const createPost = async (authorUid: string, data: CreatePostData) => {
    const profile = await getUserProfileOnce(authorUid);
    if (!profile) {
        throw new Error("User profile not found.");
    }

    const characterLimit = profile.isPremium ? 3000 : 300;

    if (data.content.length > characterLimit) {
        throw new Error(`Post content exceeds the character limit of ${characterLimit}.`);
    }
    
    await runTransaction(db, async (transaction) => {
        let memberRef;
        let memberDoc;

        // --- READ PHASE ---
        // If it's a tribe post, read the member document first.
        if (data.tribeId) {
            memberRef = doc(db, 'tribes', data.tribeId, 'members', authorUid);
            memberDoc = await transaction.get(memberRef);
        }

        // --- WRITE PHASE ---
        const postsCollectionRef = collection(db, 'posts');
        
        // Automatically detect link in content
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const links = data.content.match(urlRegex);
        const linkUrl = data.linkUrl || (links ? links[0] : undefined);
        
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
        };

        if (data.pollOptions && data.pollOptions.length > 0) {
            postData.pollOptions = data.pollOptions.map(option => ({
                option,
                votes: 0
            }));
        } else {
            postData.pollOptions = null;
        }

        const newPostRef = doc(postsCollectionRef);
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
    const posts: Post[] = await Promise.all(querySnapshot.docs.map(async (doc) => {
        const postData = doc.data();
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
            id: doc.id,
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

// Get posts from a specific tribe
export const getPostsByTribe = async(tribeId: string, postLimit = 20): Promise<Post[]> => {
    const postsCollectionRef = collection(db, 'posts');
    const q = query(
        postsCollectionRef, 
        where('tribeId', '==', tribeId), 
        where('isArchived', '==', false),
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
    } as Post;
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
