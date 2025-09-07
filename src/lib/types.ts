

import type { UserProfile } from './user-service';
import type { Timestamp } from 'firebase/firestore';

// Note: We are now using UserProfile from user-service as the primary user type
// The old User type can be deprecated or kept for mock data compatibility.
export interface User {
  id: string;
  username: string;
  displayName: string;
  profilePicUrl: string;
  walletAddress: string;
  'data-ai-hint'?: string;
  isPremium?: boolean;
  tribe?: Tribe;
  activeMovement?: Movement;
  ownedBadgeIds?: string[];
}

export interface Comment {
    id: string;
    author: UserProfile; // Changed from User to UserProfile
    content: string;
    createdAt: Timestamp; // Changed from string to Timestamp
}

export interface Post {
  id: string;
  author: UserProfile; // Changed from User to UserProfile
  content: string;
  mediaUrl?: string;
  createdAt: Timestamp; // Changed from string to Timestamp
  likeCount?: number;
  commentCount?: number;
  'data-ai-hint'?: string;
  comments?: Comment[];
}

export interface Transaction {
  id: string;
  type: 'sent' | 'received';
  counterparty: string;
  amount: number;
  date: string;
  status: 'Confirmed' | 'Pending' | 'Failed';
}

export interface Notification {
  id: string;
  user: User;
  message: string;
  createdAt: string;
}

export type UrgencyLevel = 'low' | 'medium' | 'high';

export interface Gift {
  id: string;
  name: string;
  cost: number;
  icon: string;
  tier: 'basic' | 'premium' | 'sponsored';
}

export interface Tribe {
    id: string;
    name: string;
    icon: React.ElementType;
}

export interface Movement {
    id: string;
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

export interface ChatMessage {
    id: string;
    author: User;
    content: string;
    timestamp: string;
}

export interface ChatConversation {
    id: string;
    type: 'dm' | 'group' | 'tribe';
    name: string;
    avatarUrl: string;
    description: string;
    messages: ChatMessage[];
}
