

import type { UserProfile } from './user-service';
import type { Timestamp } from 'firebase/firestore';

export type PostType = 'text' | 'statement' | 'blog' | 'poll' | 'video' | 'fire';

// Note: We are now using UserProfile from user-service as the primary user type
// The old User type can be deprecated or kept for mock data compatibility.
export interface User extends UserProfile {
  id: string; // for mock data compatibility
  profilePicUrl: string; // for mock data compatibility
  'data-ai-hint'?: string;
  activeMovement?: Movement;
  ownedBadgeIds?: string[];
}

export interface Comment {
    id: string;
    author: UserProfile;
    content: string;
    createdAt: Timestamp;
    parentId?: string; // For threaded replies
    likeCount?: number;
    likes?: string[]; // Array of UIDs who liked the comment
    children?: Comment[]; // For nesting in the UI
}

export interface PollOption {
    option: string;
    votes: number;
    voters?: string[]; // Array of UIDs who voted for this option
}

export interface GiftReceipt {
    giftId: string;
    icon: string;
    name: string;
    senderId: string;
}

export interface Post {
  id: string;
  author: UserProfile; // Changed from User to UserProfile
  type: PostType;
  content: string;
  title?: string; // For blogs
  mediaUrl?: string; // For a single image/video preview
  linkUrl?: string; // For link previews
  pollOptions?: PollOption[]; // For polls
  createdAt: Timestamp; // Changed from string to Timestamp
  likeCount?: number;
  commentCount?: number;
  likes?: string[]; // Array of UIDs
  giftsReceived?: GiftReceipt[];
  'data-ai-hint'?: string;
  comments?: Comment[];
  tribeId?: string;
  tribe?: Pick<Tribe, 'id' | 'name' | 'icon' | 'totemIcon' | 'roles'>;
  isPinned?: boolean;
  isArchived?: boolean;
  isAnnouncement?: boolean;
  threadId?: string; // For linking threaded posts
  threadPostNumber?: number;
  threadTotalPosts?: number;
}

export interface Transaction {
  id: string;
  type: 'sent' | 'received';
  counterparty: string;
  amount: number;
  date: string;
  status: 'Confirmed' | 'Pending' | 'Failed';
}

export type NotificationType = 'follow' | 'like' | 'comment' | 'reply' | 'gift' | 'follow_request' | 'follow_request_approved';

export interface Notification {
  id: string;
  actor: UserProfile;
  recipientUid: string;
  type: NotificationType;
  entityId: string; // e.g., postId, commentId, followerUid
  entityUrl?: string;
  message: string;
  read: boolean;
  createdAt: Timestamp;
}

export type UrgencyLevel = 'low' | 'medium' | 'high';

export interface Gift {
  id: string;
  name: string;
  cost: number;
  icon: string;
  tier: 'basic' | 'premium' | 'sponsored';
}

export type TribeMemberRole = 'leader' | 'elder' | 'member' | 'newbie';

export interface TribeMember {
    uid: string;
    role: TribeMemberRole;
    stats: {
        postCount: number;
        likeCount: number;
    };
    level: string; // e.g., "Newbie", "Member", "Elder-in-Training"
}

export interface Tribe {
    id: string;
    name: string;
    motto?: string;
    description: string;
    category: string;
    icon: string; // Emblem
    totemIcon?: string;
    privacy: 'public' | 'private' | 'premium';
    rules?: string;
    chiefUid: string;
    chief: UserProfile | null;
    leaders?: UserProfile[];
    members: string[]; // This remains for quick checks like `array-contains`
    memberCount: number;
    roles: { [key: string]: TribeMemberRole }; 
    createdAt: Timestamp;
    treasury?: {
      points: number;
    }
    bannerUrl?: string | null;
    backgroundUrl?: string | null;
}


export interface Movement {
    id:string;
    name: string;
    description: string;
    icon: React.ElementType;
    endsAt: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export type ConversationType = 'dm' | 'group' | 'random';

export interface ChatMessage {
    id: string;
    authorUid: string;
    content: string;
    createdAt: Timestamp;
    conversationType: ConversationType;
    // For UI display, denormalized
    author?: UserProfile;
}

export interface AnonymousParticipantData {
    uid: string;
    age: number;
    gender: string;
    country: string;
}

// Holds participant info for display
export interface Participant {
    uid: string;
    displayName: string;
    photoURL: string;
}

export interface ChatConversation {
    id:string;
    type: ConversationType;
    participantUids: string[];
    participants: Participant[] | AnonymousParticipantData[]; // Denormalized data for easy access
    
    // For group chats
    groupName?: string;
    groupAvatar?: string;
    roles?: { [key: string]: 'leader' | 'elder' | 'member' };

    // For quick display in conversation list
    lastMessage?: {
        content: string;
        senderUid: string;
        createdAt: Timestamp;
    };
    updatedAt: Timestamp;
    // Tracks unread messages for each participant
    unreadCount: { [key: string]: number };
}

// For random chat queue
export interface QueueMember extends AnonymousParticipantData {
    queuedAt: Timestamp;
}

export interface VaultItem {
    id: string;
    mediaUrl: string;
    type: 'image' | 'video' | 'sound';
    category?: string; // Custom user-defined category
    note?: string; // Custom user-defined note
    tags?: string[]; // AI-generated tags
    savedAt: Timestamp;
    // a small image to show in the vault grid
    thumbnailUrl?: string; 
}

      