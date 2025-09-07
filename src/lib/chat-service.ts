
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
    getDocs
} from 'firebase/firestore';
import type { 
    ChatConversation,
    ChatMessage,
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

// Gets a stream of messages for a given conversation
export const getMessagesForConversation = (
    conversationId: string, 
    onUpdate: (messages: ChatMessage[]) => void
): (() => void) => {
    const messagesRef = collection(db, 'conversations', conversationId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
        const messages: ChatMessage[] = await Promise.all(
            querySnapshot.docs.map(async (doc) => {
                 const data = doc.data();
                 // Denormalize author data for display
                 const author = await getUserProfileOnce(data.authorUid);
                return {
                    id: doc.id,
                    ...data,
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
        });
    });
}

// Creates a new direct message conversation (or returns an existing one)
export const createOrGetDirectConversation = async (user1: UserProfile, user2: UserProfile): Promise<string> => {
    const conversationsRef = collection(db, 'conversations');

    // Query for an existing DM between these two users
    const q = query(
        conversationsRef,
        where('type', '==', 'dm'),
        where('participantUids', 'array-contains', user1.uid)
    );

    const querySnapshot = await getDocs(q);
    const existingConvo = querySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as ChatConversation))
        .find(convo => convo.participantUids.includes(user2.uid));

    if (existingConvo) {
        return existingConvo.id;
    }

    // If no conversation exists, create one
    const participants: Participant[] = [
        { 
            uid: user1.uid, 
            displayName: user1.displayName || user1.username || 'User 1', 
            photoURL: user1.photoURL || `https://placehold.co/100x100/374151/FFFFFF?text=${(user1.displayName || 'U').charAt(0)}`
        },
        { 
            uid: user2.uid, 
            displayName: user2.displayName || user2.username || 'User 2', 
            photoURL: user2.photoURL || `https://placehold.co/100x100/374151/FFFFFF?text=${(user2.displayName || 'U').charAt(0)}`
        },
    ];

    const newConversationData = {
        type: 'dm',
        participantUids: [user1.uid, user2.uid],
        participants: participants,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    const newConversationDoc = await addDoc(conversationsRef, newConversationData);
    return newConversationDoc.id;
};
