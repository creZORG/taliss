
import { 
    db 
} from './firebase';
import {
    collection,
    query,
    where,
    onSnapshot,
    orderBy,
    addDoc,
    serverTimestamp,
    doc,
    runTransaction,
    getDocs,
    getDoc,
    updateDoc,
    increment,
} from 'firebase/firestore';
import type { 
    ChatConversation,
    ChatMessage,
    ConversationType,
    Participant 
} from './types';
import { getUserProfileOnce, type UserProfile } from './user-service';

// Gets a stream of conversations for a given user
export const getConversationsForUser = (
    userId: string, 
    onUpdate: (conversations: ChatConversation[]) => void
): (() => void) => {
    const conversationsRef = collection(db, 'conversations');
    const q = query(
        conversationsRef, 
        where('participantUids', 'array-contains', userId),
        orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const conversations = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as ChatConversation));
        onUpdate(conversations);
    }, (error) => {
        console.error("Error fetching conversations: ", error);
    });

    return unsubscribe;
}

// Gets only direct conversations
export const getDirectConversationsForUser = (userId: string, onUpdate: (conversations: ChatConversation[]) => void): (() => void) => {
    const q = query(
        collection(db, 'conversations'),
        where('participantUids', 'array-contains', userId),
        where('type', 'in', ['dm', 'random']),
        orderBy('updatedAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
        const convos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatConversation));
        onUpdate(convos);
    });
};

// Gets only group conversations
export const getGroupConversationsForUser = (userId: string, onUpdate: (conversations: ChatConversation[]) => void): (() => void) => {
    const q = query(
        collection(db, 'conversations'),
        where('participantUids', 'array-contains', userId),
        where('type', '==', 'group'),
        orderBy('updatedAt', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
        const convos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatConversation));
        onUpdate(convos);
    });
};


// Listen for whether any conversations have unread messages
export const listenForUnreadConversations = (
    userId: string, 
    onUpdate: (count: number) => void
): (() => void) => {
     const conversationsRef = collection(db, 'conversations');
    const q = query(
        conversationsRef, 
        where('participantUids', 'array-contains', userId),
        where(`unreadCount.${userId}`, '>', 0)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        onUpdate(querySnapshot.size);
    }, (error) => {
        console.error("Error listening for unread conversations: ", error);
    });

    return unsubscribe;
};


// Gets a stream of messages for a given conversation
export const getMessagesForConversation = (
    conversationId: string, 
    onUpdate: (messages: ChatMessage[]) => void
): (() => void) => {
    const messagesRef = collection(db, 'conversations', conversationId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
        const conversationDoc = await getDoc(doc(db, 'conversations', conversationId));
        if (!conversationDoc.exists()) {
             onUpdate([]);
             return;
        }
        const conversationType = (conversationDoc.data() as ChatConversation)?.type || 'dm';

        const messages: ChatMessage[] = await Promise.all(
            querySnapshot.docs.map(async (docSnap) => {
                 const data = docSnap.data();
                 // Denormalize author data for display, unless it's a random chat
                 let author;
                 if (conversationType !== 'random') {
                    author = await getUserProfileOnce(data.authorUid);
                 }

                return {
                    id: docSnap.id,
                    ...data,
                    conversationType: conversationType, // Add conversation type to message
                    author
                } as ChatMessage;
            })
        );
        onUpdate(messages);
    }, (error) => {
        console.error("Error fetching messages: ", error);
    });

    return unsubscribe;
}

// Sends a new message
export const sendMessage = async (
    conversationId: string, 
    authorUid: string, 
    content: string
): Promise<void> => {
    if (!content.trim()) {
        throw new Error("Message content cannot be empty.");
    }

    const conversationRef = doc(db, 'conversations', conversationId);
    const messagesRef = collection(conversationRef, 'messages');

    const newMessage = {
        authorUid,
        content,
        createdAt: serverTimestamp(),
    };

    // Use a transaction to update both the new message and the conversation's last message atomically
    await runTransaction(db, async (transaction) => {
        const convoDoc = await transaction.get(conversationRef);
        if (!convoDoc.exists()) throw new Error("Conversation not found.");

        const convoData = convoDoc.data() as ChatConversation;
        const unreadCountUpdates: { [key: string]: any } = {};

        // Increment unread count for all participants except the sender
        convoData.participantUids.forEach(uid => {
            if (uid !== authorUid) {
                unreadCountUpdates[`unreadCount.${uid}`] = increment(1);
            }
        });
        
        // First, add the new message
        transaction.set(doc(messagesRef), newMessage);

        // Then, update the parent conversation document
        transaction.update(conversationRef, {
            lastMessage: {
                content,
                senderUid: authorUid,
                createdAt: serverTimestamp(), // Use server timestamp for consistency
            },
            updatedAt: serverTimestamp(),
            ...unreadCountUpdates, // Apply unread count increments
        });
    });
}

// Mark a conversation as read for the current user
export const markConversationAsRead = async (conversationId: string, userId: string) => {
    const conversationRef = doc(db, 'conversations', conversationId);
    const updatePath = `unreadCount.${userId}`;

    await updateDoc(conversationRef, {
        [updatePath]: 0
    }).catch(error => {
        console.error("Error marking conversation as read: ", error);
        // It's okay to fail silently here, as it's not a critical operation
    });
};


// Creates a new direct message conversation (or returns an existing one)
export const createOrGetDirectConversation = async (user1: UserProfile, user2: UserProfile): Promise<string> => {
    const conversationsRef = collection(db, 'conversations');

    // Query for an existing DM between these two users
    const q = query(
        conversationsRef,
        where('type', '==', 'dm'),
        where('participantUids', 'in', [[user1.uid, user2.uid], [user2.uid, user1.uid]])
    );
    

    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        return querySnapshot.docs[0].id;
    }


    const unreadCount = {
        [user1.uid]: 0,
        [user2.uid]: 0
    };

    // If no conversation exists, create one
    const participants: Participant[] = [
        { 
            uid: user1.uid, 
            displayName: user1.displayName || user1.username || 'User', 
            photoURL: user1.photoURL || `https://placehold.co/100x100/374151/FFFFFF?text=${(user1.displayName || 'U').charAt(0)}`
        },
        { 
            uid: user2.uid, 
            displayName: user2.displayName || user2.username || 'User', 
            photoURL: user2.photoURL || `https://placehold.co/100x100/374151/FFFFFF?text=${(user2.displayName || 'U').charAt(0)}`
        },
    ];

    const newConversationData = {
        type: 'dm',
        participantUids: [user1.uid, user2.uid],
        participants: participants,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        unreadCount: unreadCount,
    };

    const newConversationDoc = await addDoc(conversationsRef, newConversationData);
    return newConversationDoc.id;
};


// Creates a new group conversation
export const createGroupConversation = async (
    creator: UserProfile,
    memberUids: string[],
    groupName: string,
    groupAvatar?: string
): Promise<string> => {
    const allParticipantUids = [creator.uid, ...memberUids];
    const uniqueParticipantUids = [...new Set(allParticipantUids)];

    if (uniqueParticipantUids.length < 2) {
        throw new Error("A clan must have at least two members.");
    }

    const participantProfiles = await Promise.all(
        uniqueParticipantUids.map(uid => getUserProfileOnce(uid))
    );

    const participants: Participant[] = participantProfiles
        .filter((p): p is UserProfile => p !== null)
        .map(p => ({
            uid: p.uid,
            displayName: p.displayName || p.username || 'User',
            photoURL: p.photoURL || `https://placehold.co/100x100/374151/FFFFFF?text=${(p.displayName || 'U').charAt(0)}`
        }));
    
    if (participants.length !== uniqueParticipantUids.length) {
        throw new Error("One or more invited members could not be found.");
    }

    const unreadCount = uniqueParticipantUids.reduce((acc, uid) => {
        acc[uid] = 0;
        return acc;
    }, {} as { [key: string]: number });
    
    const newConversationData = {
        type: 'group',
        participantUids: uniqueParticipantUids,
        participants: participants,
        groupName: groupName.trim(),
        groupAvatar: groupAvatar || null,
        roles: {
            [creator.uid]: 'leader',
        },
        createdBy: creator.uid,
        admins: [creator.uid],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        unreadCount: unreadCount,
    };

    const newConversationDoc = await addDoc(collection(db, 'conversations'), newConversationData);
    return newConversationDoc.id;
}
