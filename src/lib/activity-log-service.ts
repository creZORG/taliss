
import { db } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export type ActionType = 
    | 'USER_LOGIN'
    | 'USER_REGISTER'
    | 'UPDATE_PROFILE'
    | 'UPDATE_USERNAME'
    | 'CREATE_POST'
    | 'CREATE_THREAD'
    | 'DELETE_POST'
    | 'LIKE'
    | 'CREATE_COMMENT'
    | 'REPLY_TO_COMMENT'
    | 'FOLLOW_USER'
    | 'UNFOLLOW_USER'
    | 'REQUEST_FOLLOW'
    | 'APPROVE_FOLLOW_REQUEST'
    | 'DECLINE_FOLLOW_REQUEST'
    | 'ADD_BOOKMARK'
    | 'REMOVE_BOOKMARK'
    | 'SAVE_TO_VAULT'
    | 'CREATE_TRIBE'
    | 'JOIN_TRIBE'
    | 'LEAVE_TRIBE'
    | 'JOIN_RANDOM_CHAT_QUEUE'
    | 'LEAVE_RANDOM_CHAT_QUEUE';

export type EntityType = 
    | 'user'
    | 'post'
    | 'comment'
    | 'tribe'
    | 'thread'
    | 'system'
    | 'image'
    | 'video';

interface ActivityLogData {
    actionType: ActionType;
    entityType: EntityType;
    entityId: string;
    context?: Record<string, any>;
}

/**
 * Logs a user activity to Firestore for auditing, rewards, and analysis.
 * @param userId The UID of the user performing the action.
 * @param data The structured data about the activity.
 */
export const logActivity = async (userId: string, data: ActivityLogData): Promise<void> => {
    if (!userId) {
        console.warn("Attempted to log activity for an unknown user.");
        return;
    }

    try {
        await addDoc(collection(db, 'activityLogs'), {
            userId,
            ...data,
            timestamp: serverTimestamp(),
            // In a real backend, you'd add more server-side context here,
            // like IP address, user agent, etc. for fraud detection.
        });
    } catch (error) {
        console.error("Failed to log user activity:", error);
        // Fail silently so as not to interrupt the user's action.
    }
};
