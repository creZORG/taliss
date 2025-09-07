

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
    author: User;
    content: string;
    createdAt: string;
}

export interface Post {
  id:string;
  author: User;
  content: string;
  mediaUrl?: string;
  createdAt: string;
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
