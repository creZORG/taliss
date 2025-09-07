
import { db } from './firebase';
import { 
    collection, 
    addDoc, 
    query, 
    where, 
    orderBy, 
    limit, 
    onSnapshot,
    serverTimestamp,
    writeBatch,
    getDocs
} from 'firebase/firestore';
import { getUserProfileOnce } from './user-service';
import type { Notification, NotificationType } from './types';

interface CreateNotificationData {
    recipientUid: string;
    actorUid: string;
    type: NotificationType;
    entityId: string; // ID of the post, comment, or user being followed
    entityUrl?: string; // Link to the content
}

function getNotificationMessage(type: NotificationType, actorName: string): string {
    switch (type) {
        case 'like':
            return `liked your post.`;
        case 'comment':
            return `commented on your post.`;
        case 'follow':
            return `started following you.`;
        default:
            return `interacted with you.`;
    }
}


export const createNotification = async (data: CreateNotificationData) => {
    const { recipientUid, actorUid, type, entityId, entityUrl } = data;

    // Prevent self-notifications
    if (recipientUid === actorUid) {
        return;
    }

    const actor = await getUserProfileOnce(actorUid);
    if (!actor) {
        throw new Error("Notification actor not found.");
    }

    const message = getNotificationMessage(type, actor.displayName || 'Someone');

    await addDoc(collection(db, 'notifications'), {
        recipientUid,
        actorUid,
        type,
        entityId,
        entityUrl: entityUrl || null,
        message,
        read: false,
        createdAt: serverTimestamp(),
    });
};

export const getNotifications = (
    recipientUid: string, 
    onUpdate: (notifications: Notification[]) => void
): (() => void) => {
    const notificationsRef = collection(db, 'notifications');
    const q = query(
        notificationsRef, 
        where('recipientUid', '==', recipientUid), 
        orderBy('createdAt', 'desc'),
        limit(50) // Limit to the latest 50 notifications
    );

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
        const notifications: Notification[] = await Promise.all(
            querySnapshot.docs.map(async (doc) => {
                const data = doc.data();
                const actor = await getUserProfileOnce(data.actorUid);
                return {
                    id: doc.id,
                    recipientUid: data.recipientUid,
                    actor: actor || { uid: 'unknown', displayName: 'Unknown User', email: '' }, // Fallback actor
                    type: data.type,
                    entityId: data.entityId,
                    entityUrl: data.entityUrl,
                    message: data.message,
                    read: data.read,
                    createdAt: data.createdAt,
                } as Notification;
            })
        );
        onUpdate(notifications);
    });

    return unsubscribe;
};


export const markNotificationsAsRead = async (recipientUid: string) => {
    const notificationsRef = collection(db, "notifications");
    const q = query(
        notificationsRef,
        where('recipientUid', '==', recipientUid),
        where('read', '==', false)
    );

    const querySnapshot = await getDocs(q);
    const batch = writeBatch(db);

    querySnapshot.docs.forEach(doc => {
        batch.update(doc.ref, { read: true });
    });

    await batch.commit();
};
