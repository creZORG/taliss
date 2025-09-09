
import { db } from './firebase';
import {
    collection,
    doc,
    setDoc,
    serverTimestamp,
    deleteDoc,
    onSnapshot,
    updateDoc,
    addDoc,
} from 'firebase/firestore';
import type { AnonymousParticipantData, QueueMember } from './types';


// Adds a user to the random chat queue
export const joinRandomChatQueue = async (data: Omit<QueueMember, 'queuedAt'>): Promise<void> => {
    const queueRef = doc(db, 'randomChatQueue', data.uid);
    await setDoc(queueRef, {
        ...data,
        queuedAt: serverTimestamp(),
    });
};

// Removes a user from the random chat queue
export const leaveRandomChatQueue = async (uid: string): Promise<void> => {
    const queueRef = doc(db, 'randomChatQueue', uid);
    await deleteDoc(queueRef);
};

// Listens for a match on the user's profile
export const listenForMatch = (uid: string, onMatch: (chatId: string | null) => void): (() => void) => {
    const userDocRef = doc(db, 'users', uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
        const data = docSnap.data();
        if (data?.matchedRandomChatId) {
            onMatch(data.matchedRandomChatId);
            // Clear the field so we don't re-trigger
            updateDoc(userDocRef, { matchedRandomChatId: null });
        }
    });
    return unsubscribe;
};

// Leaves and deletes a random chat
export const leaveRandomChat = async (conversationId: string): Promise<void> => {
    const conversationRef = doc(db, 'conversations', conversationId);
    // In a real app, you might want to add more checks (e.g., ensure user is a participant)
    // For now, we'll just delete it.
    await deleteDoc(conversationRef);
}

// In a real application, a Cloud Function would handle the matching logic.
// It would look something like this (for illustrative purposes):
/*
exports.matchRandomChatUsers = functions.firestore
    .document('randomChatQueue/{userId}')
    .onCreate(async (snap, context) => {
        const queueRef = db.collection('randomChatQueue');
        const queuedUsers = await queueRef.orderBy('queuedAt', 'asc').limit(2).get();

        if (queuedUsers.size < 2) {
            return null; // Not enough users to match
        }

        const usersToMatch = queuedUsers.docs.map(d => ({ id: d.id, ...d.data() }));
        const [user1, user2] = usersToMatch;

        // Create new random conversation
        const conversationRef = await db.collection('conversations').add({
            type: 'random',
            participantUids: [user1.id, user2.id],
            participants: [
                { uid: user1.id, age: user1.age, gender: user1.gender, country: user1.country },
                { uid: user2.id, age: user2.age, gender: user2.gender, country: user2.country }
            ],
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            unreadCount: { [user1.id]: 0, [user2.id]: 0 },
        });

        const batch = db.batch();

        // Notify users of the match by updating their profiles
        const user1Ref = db.collection('users').doc(user1.id);
        const user2Ref = db.collection('users').doc(user2.id);
        batch.update(user1Ref, { matchedRandomChatId: conversationRef.id });
        batch.update(user2Ref, { matchedRandomChatId: conversationRef.id });

        // Remove matched users from the queue
        const user1QueueRef = queueRef.doc(user1.id);
        const user2QueueRef = queueRef.doc(user2.id);
        batch.delete(user1QueueRef);
        batch.delete(user2QueueRef);

        await batch.commit();
        return `Matched ${user1.id} with ${user2.id}`;
    });
*/
