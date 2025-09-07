

import type { User, Post, Transaction, Notification, Gift as GiftType, Comment, Tribe, Movement, Badge, ChatConversation, ChatMessage } from './types';
import { Gem, Leaf, Rocket, Award, Gift, Star, Shield, Zap } from 'lucide-react';


export const mockUsers: User[] = [
  {
    id: 'user-1',
    uid: 'user-1-uid',
    username: 'web3lover',
    displayName: 'Alex',
    profilePicUrl: 'https://placehold.co/100x100/374151/FFFFFF?text=A',
    email: 'alex@mnyama.dev',
    'data-ai-hint': 'profile picture',
    walletAddress: '0x1234...5678',
    isPremium: true,
    ownedBadgeIds: ['badge-1', 'badge-4', 'badge-5'],
    activeMovement: { id: 'movement-2', name: '#WAGMI', description: 'We\'re all gonna make it. Spread positivity.', icon: Rocket, endsAt: 'in 5 days' },
  },
  {
    id: 'user-2',
    uid: 'user-2-uid',
    username: 'amina_creates',
    displayName: 'Amina',
    profilePicUrl: 'https://placehold.co/100x100/374151/FFFFFF?text=A',
    email: 'amina@mnyama.dev',
    'data-ai-hint': 'profile picture',
    walletAddress: '0xabcd...efgh',
    isPremium: false,
  },
  {
    id: 'user-3',
    uid: 'user-3-uid',
    username: 'kwame_films',
    displayName: 'Kwame',
    profilePicUrl: 'https://placehold.co/100x100/374151/FFFFFF?text=K',
    email: 'kwame@mnyama.dev',
    'data-ai-hint': 'profile picture',
    walletAddress: '0xijkl...mnop',
    isPremium: true,
    activeMovement: { id: 'movement-3', name: '#ArtIsLife', description: 'Celebrate the power of digital art.', icon: Gem, endsAt: 'in 2 days' },
  },
  {
    id: 'user-4',
    uid: 'user-4-uid',
    username: 'chris_writes',
    displayName: 'Chris',
    profilePicUrl: 'https://placehold.co/100x100/374151/FFFFFF?text=C',
    email: 'chris@mnyama.dev',
    'data-ai-hint': 'profile picture',
    walletAddress: '0xqrst...uvwx',
    isPremium: false,
  },
];


export const mockTribes: Tribe[] = [
    { id: 'tribe-1', name: 'Creators', icon: Gem, chief: mockUsers[1], leaders: [mockUsers[2], mockUsers[3]] },
    { id: 'tribe-2', name: 'Builders', icon: Rocket, chief: mockUsers[0], leaders: [mockUsers[1], mockUsers[3]] },
];


export const mockMovements: Movement[] = [
    { id: 'movement-1', name: '#EcoWarriors', description: 'Show your support for a greener planet. Join now to display this movement on your profile.', icon: Leaf, endsAt: 'in 3 days' },
    { id: 'movement-2', name: '#WAGMI', description: 'We\'re all gonna make it. Spread positivity and good vibes across the platform.', icon: Rocket, endsAt: 'in 5 days' },
    { id: 'movement-3', name: '#ArtIsLife', description: 'A movement for artists and art lovers to celebrate the power of digital and traditional art.', icon: Gem, endsAt: 'in 2 days' },
]

export const mockBadges: Badge[] = [
    { id: 'badge-1', name: 'Early Bird', description: 'Awarded to the first 1,000 users to join Mnyama.', icon: Award, rarity: 'epic' },
    { id: 'badge-2', name: 'Giga Gifter', description: 'Awarded for sending over 1,000 gifts to other users.', icon: Gift, rarity: 'legendary' },
    { id: 'badge-3', name: 'Community Pillar', description: 'Received 100 gifts on a single post.', icon: Star, rarity: 'rare' },
    { id: 'badge-4', name: 'Verified Human', description: 'Completed identity verification and achieved a high Humanity Score.', icon: Shield, rarity: 'common' },
    { id: 'badge-5', name: 'Streak Keeper', description: 'Maintained a login streak for 7 consecutive days.', icon: Zap, rarity: 'common' },
];

export const mockUser = mockUsers[0];

const mockComments: Comment[] = [
    // This data is no longer used by the app, but kept for reference
]

export const mockPosts: Post[] = [
  // This data is no longer used by the app, but kept for reference
];

export const mockTransactions: Transaction[] = [
  {
    id: 'txn-1',
    type: 'received',
    counterparty: 'Bella',
    amount: 100,
    date: '2024-07-20',
    status: 'Confirmed',
  },
  {
    id: 'txn-2',
    type: 'sent',
    counterparty: 'Chloe',
    amount: 50,
    date: '2024-07-19',
    status: 'Confirmed',
  },
  {
    id: 'txn-3',
    type: 'received',
    counterparty: 'dApp Bounty',
    amount: 500,
    date: '2024-07-18',
    status: 'Confirmed',
  },
  {
    id: 'txn-4',
    type: 'sent',
    counterparty: 'Bella',
    amount: 25,
    date: '2024-07-17',
    status: 'Pending',
  },
];

export const mockNotifications: Notification[] = [
    // This data is no longer used by the app, but kept for reference
];

export const mockGifts: GiftType[] = [
  { id: 'gift-1', name: 'Flower', cost: 10, icon: '🌸', tier: 'basic' },
  { id: 'gift-2', name: 'Claps', cost: 25, icon: '👏', tier: 'basic' },
  { id: 'gift-3', name: 'Coffee', cost: 50, icon: '☕', tier: 'basic' },
  { id: 'gift-4', name: 'Heart', cost: 100, icon: '❤️', tier: 'premium' },
  { id: 'gift-5', name: 'Diamond', cost: 500, icon: '💎', tier: 'premium' },
  { id: 'gift-6', name: 'Rocket', cost: 1000, icon: '🚀', tier: 'premium' },
];

export const mockConversations: ChatConversation[] = [
    // This data is no longer used by the app, but kept for reference
];
