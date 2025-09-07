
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
    getDocs,
    doc,
    updateDoc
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
        case 'follow_request':
            return `wants to follow you.`;
        case 'follow_request_approved':
            return `approved your follow request.`;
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
        // We no longer filter out follow_request here, they are just normal notifications
        orderBy('createdAt', 'desc'),
        limit(50) // Limit to the latest 50 notifications
    );

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
        const notifications: Notification[] = await Promise.all(
            querySnapshot.docs.map(async (docSnap) => {
                const data = docSnap.data();
                const actor = await getUserProfileOnce(data.actorUid);
                return {
                    id: docSnap.id,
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
    }, (error) => {
        console.error("Error fetching real-time notifications:", error);
    });

    return unsubscribe;
};


export const markNotificationsAsRead = async (recipientUid: string, notificationIds: string[]) => {
    if (notificationIds.length === 0) return;
    
    const batch = writeBatch(db);

    notificationIds.forEach(id => {
        const notificationRef = doc(db, "notifications", id);
        batch.update(notificationRef, { read: true });
    });

    await batch.commit();
};

export const markNotificationAsRead = async (notificationId: string) => {
    const notificationRef = doc(db, "notifications", notificationId);
    await updateDoc(notificationRef, { read: true });
};
