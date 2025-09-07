
import { db, auth } from './firebase';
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
} from 'firebase/firestore';
import { getUserProfileOnce, UserProfile, getFollowing, getFollowers } from './user-service';
import type { Post, Comment, PostType } from './types';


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
}

// Create a new post
export const createPost = async (data: CreatePostData) => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
        throw new Error('You must be logged in to create a post.');
    }

    const profile = await getUserProfileOnce(currentUser.uid);
    const characterLimit = profile?.isPremium ? 3000 : 300;

    if (data.content.length > characterLimit) {
        throw new Error(`Post content exceeds the character limit of ${characterLimit}.`);
    }
    
    const postsCollectionRef = collection(db, 'posts');
    
    // Automatically detect link in content
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const links = data.content.match(urlRegex);
    const linkUrl = data.linkUrl || (links ? links[0] : undefined);
    
    const postData: any = {
        authorUid: currentUser.uid,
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
    };

    if (data.pollOptions && data.pollOptions.length > 0) {
        postData.pollOptions = data.pollOptions.map(option => ({
            option,
            votes: 0
        }));
    } else {
        postData.pollOptions = null;
    }

    const newPostDoc = await addDoc(postsCollectionRef, postData);
    return newPostDoc.id;
};

// Generic post fetching function
const fetchPosts = async (q: any): Promise<Post[]> => {
    const querySnapshot = await getDocs(q);
    const posts: Post[] = await Promise.all(querySnapshot.docs.map(async (doc) => {
        const postData = doc.data();
        const author = await getAuthorForPost(postData.authorUid);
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
        } as Post;
    }));
    return posts;
}


// Get a list of recent posts for "For You" feed
export const getPosts = async (postLimit = 20): Promise<Post[]> => {
    const postsCollectionRef = collection(db, 'posts');
    const q = query(postsCollectionRef, orderBy('createdAt', 'desc'), limit(postLimit));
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
    const q = query(postsCollectionRef, where('authorUid', 'in', followingUids), orderBy('createdAt', 'desc'), limit(postLimit));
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
    const q = query(postsCollectionRef, where('authorUid', 'in', friendsUids), orderBy('createdAt', 'desc'), limit(postLimit));
    return fetchPosts(q);
}

// Get a single post by its ID
export const getPostById = async (postId: string): Promise<Post | null> => {
    const postDocRef = doc(db, 'posts', postId);
    const docSnap = await getDoc(postDocRef);

    if (docSnap.exists()) {
        const postData = docSnap.data();
        const author = await getAuthorForPost(postData.authorUid);
        const comments = await getCommentsForPost(postId);
        return {
            id: docSnap.id,
            author,
            type: postData.type || 'text',
            content: postData.content,
            title: postData.title,
            likeCount: postData.likeCount,
            commentCount: postData.commentCount,
            createdAt: postData.createdAt as Timestamp,
            comments,
            linkUrl: postData.linkUrl,
            pollOptions: postData.pollOptions,
            likes: postData.likes || [],
        } as Post;
    } else {
        return null;
    }
};

// Toggle a like on a post
export const toggleLike = async (postId: string): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
        throw new Error('You must be logged in to like a post.');
    }

    const postDocRef = doc(db, 'posts', postId);
    
    await runTransaction(db, async (transaction) => {
        const postDoc = await transaction.get(postDocRef);
        if (!postDoc.exists()) {
            throw "Post does not exist!";
        }

        const postData = postDoc.data();
        const currentLikes = postData.likes || [];
        const isLiked = currentLikes.includes(currentUser.uid);

        if (isLiked) {
            // Unlike the post
            transaction.update(postDocRef, {
                likes: arrayRemove(currentUser.uid),
                likeCount: increment(-1),
            });
        } else {
            // Like the post
            transaction.update(postDocRef, {
                likes: arrayUnion(currentUser.uid),
                likeCount: increment(1),
            });
        }
    });
};


// Add a comment to a post
export const addCommentToPost = async (postId: string, content: string): Promise<void> => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
        throw new Error('You must be logged in to comment.');
    }

    const postDocRef = doc(db, 'posts', postId);
    const commentsCollectionRef = collection(postDocRef, 'comments');
    
    await runTransaction(db, async (transaction) => {
        // Add the new comment
        const newCommentRef = doc(commentsCollectionRef);
        transaction.set(newCommentRef, {
            authorUid: currentUser.uid,
            content,
            createdAt: serverTimestamp(),
        });

        // Atomically increment the comment count on the post
        transaction.update(postDocRef, { commentCount: increment(1) });
    });
};

// Get all comments for a post
export const getCommentsForPost = async (postId: string): Promise<Comment[]> => {
    const commentsCollectionRef = collection(db, 'posts', postId, 'comments');
    const q = query(commentsCollectionRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);

    const comments: Comment[] = await Promise.all(querySnapshot.docs.map(async (doc) => {
        const commentData = doc.data();
        const author = await getAuthorForPost(commentData.authorUid);
        return {
            id: doc.id,
            author,
            content: commentData.content,
            createdAt: commentData.createdAt as Timestamp,
        } as Comment;
    }));
    
    return comments;
}
