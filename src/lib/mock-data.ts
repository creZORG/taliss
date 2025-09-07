

import type { User, Post, Transaction, Notification, Gift as GiftType, Comment, Tribe, Movement, Badge, ChatConversation, ChatMessage } from './types';
import { Gem, Leaf, Rocket, Award, Gift, Star, Shield, Zap } from 'lucide-react';


export const mockTribes: Tribe[] = [
    { id: 'tribe-1', name: 'Creators', icon: Gem },
    { id: 'tribe-2', name: 'Builders', icon: Rocket },
    { id: 'tribe-3', name: 'Explorers', icon: Leaf },
];

export const mockMovements: Movement[] = [
    { id: 'movement-1', name: '#EcoWarriors', description: 'Show your support for a greener planet.', icon: Leaf, endsAt: 'in 3 days' },
    { id: 'movement-2', name: '#WAGMI', description: 'We\'re all gonna make it. Spread positivity.', icon: Rocket, endsAt: 'in 5 days' },
    { id: 'movement-3', name: '#ArtIsLife', description: 'Celebrate the power of digital art.', icon: Gem, endsAt: 'in 2 days' },
]

export const mockBadges: Badge[] = [
    { id: 'badge-1', name: 'Early Bird', description: 'Awarded to the first 1,000 users to join Mnyama.', icon: Award, rarity: 'epic' },
    { id: 'badge-2', name: 'Giga Gifter', description: 'Awarded for sending over 1,000 gifts to other users.', icon: Gift, rarity: 'legendary' },
    { id: 'badge-3', name: 'Community Pillar', description: 'Received 100 gifts on a single post.', icon: Star, rarity: 'rare' },
    { id: 'badge-4', name: 'Verified Human', description: 'Completed identity verification and achieved a high Humanity Score.', icon: Shield, rarity: 'common' },
    { id: 'badge-5', name: 'Streak Keeper', description: 'Maintained a login streak for 7 consecutive days.', icon: Zap, rarity: 'common' },
];

export const mockUser: User = {
  id: 'user-1',
  username: 'web3lover',
  displayName: 'Alex',
  profilePicUrl: 'https://placehold.co/100x100/374151/FFFFFF?text=A',
  'data-ai-hint': 'profile picture',
  walletAddress: '0x1234...5678',
  isPremium: true,
  tribe: mockTribes[1],
  activeMovement: mockMovements[1],
  ownedBadgeIds: ['badge-1', 'badge-4', 'badge-5'],
};

export const mockUsers: User[] = [
  mockUser,
  {
    id: 'user-2',
    username: 'amina_creates',
    displayName: 'Amina',
    profilePicUrl: 'https://placehold.co/100x100/374151/FFFFFF?text=A',
    'data-ai-hint': 'profile picture',
    walletAddress: '0xabcd...efgh',
    isPremium: false,
    tribe: mockTribes[0],
  },
  {
    id: 'user-3',
    username: 'kwame_films',
    displayName: 'Kwame',
    profilePicUrl: 'https://placehold.co/100x100/374151/FFFFFF?text=K',
    'data-ai-hint': 'profile picture',
    walletAddress: '0xijkl...mnop',
    isPremium: true,
    activeMovement: mockMovements[2],
  },
  {
    id: 'user-4',
    username: 'chris_writes',
    displayName: 'Chris',
    profilePicUrl: 'https://placehold.co/100x100/374151/FFFFFF?text=C',
    'data-ai-hint': 'profile picture',
    walletAddress: '0xqrst...uvwx',
    isPremium: false,
    tribe: mockTribes[2],
  },
];

const mockComments: Comment[] = [
    {
        id: 'comment-1',
        author: mockUsers[0],
        content: 'This is absolutely stunning! Your use of color is masterful. As a premium member, I really want this to be seen!',
        createdAt: '1h ago',
    },
    {
        id: 'comment-2',
        author: mockUsers[3],
        content: 'Wow, amazing work! Keep it up.',
        createdAt: '45m ago',
    },
    {
        id: 'comment-3',
        author: mockUsers[2],
        content: 'Incredible! I love the composition.',
        createdAt: '30m ago',
    }
]

export const mockPosts: Post[] = [
  {
    id: 'post-1',
    author: mockUsers[1],
    content: 'Exploring new textures and colors in my latest art piece. The joy is in the process, not just the finished product. Thank you to everyone who supports creators! #art #painting #creative',
    mediaUrl: 'https://placehold.co/700x400/1F2937/F3F4F6?text=Captivating+Art',
    'data-ai-hint': 'art piece',
    createdAt: '2h ago',
    comments: mockComments,
  },
  {
    id: 'post-2',
    author: mockUsers[2],
    content: 'A short clip on the beauty of nature and the inspiration behind my latest work. Every single detail matters. 🎬',
    mediaUrl: 'https://placehold.co/700x400/1F2937/F3F4F6?text=Video+Preview',
    'data-ai-hint': 'nature video',
    createdAt: '5h ago',
    comments: [mockComments[1]],
  },
  {
    id: 'post-3',
    author: mockUsers[3],
    content: 'Feeling grateful today! A big thank you to the Mnyama community for your support. I believe in the power of giving and the value it brings to creators. The future is here, and it feels a lot like home. ❤️',
    createdAt: '1d ago',
    comments: [],
  },
   {
    id: 'post-4',
    author: mockUsers[1],
    content: 'Just minted my latest creation on the blockchain. So excited to share it with you all!',
    mediaUrl: 'https://placehold.co/700x400/1F2937/F3F4F6?text=NFT+Artwork',
    'data-ai-hint': 'NFT art',
    createdAt: '3d ago',
    comments: [],
  },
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
    {
        id: 'notif-1',
        user: mockUsers[1],
        message: 'sent you a gift of 100 tokens!',
        createdAt: '1h ago',
    },
    {
        id: 'notif-2',
        user: mockUsers[2],
        message: 'liked your post.',
        createdAt: '3h ago',
    },
    {
        id: 'notif-3',
        user: mockUsers[3],
        message: 'sent you a gift: "For the coffee! ☕️"',
        createdAt: '1d ago',
    }
];

export const mockGifts: GiftType[] = [
  { id: 'gift-1', name: 'Flower', cost: 10, icon: '🌸', tier: 'basic' },
  { id: 'gift-2', name: 'Claps', cost: 25, icon: '👏', tier: 'basic' },
  { id: 'gift-3', name: 'Coffee', cost: 50, icon: '☕', tier: 'basic' },
  { id: 'gift-4', name: 'Heart', cost: 100, icon: '❤️', tier: 'premium' },
  { id: 'gift-5', name: 'Diamond', cost: 500, icon: '💎', tier: 'premium' },
  { id: 'gift-6', name: 'Rocket', cost: 1000, icon: '🚀', tier: 'premium' },
];

const messages: ChatMessage[] = [
    { id: 'msg-1', author: mockUsers[1], content: 'Hey, how is it going?', timestamp: '2024-07-22T10:00:00Z'},
    { id: 'msg-2', author: mockUser, content: 'Hey Amina! Going great. Just working on the new designs. How about you?', timestamp: '2024-07-22T10:01:00Z'},
    { id: 'msg-3', author: mockUsers[1], content: 'Nice! I am excited to see them. I am doing well, just wrapped up a film shoot.', timestamp: '2024-07-22T10:02:00Z' },
    { id: 'msg-4', author: mockUser, content: 'Awesome! We should catch up soon.', timestamp: '2024-07-22T10:03:00Z' },
];

export const mockConversations: ChatConversation[] = [
    {
        id: 'convo-1',
        type: 'dm',
        name: 'Amina',
        avatarUrl: 'https://placehold.co/100x100/374151/FFFFFF?text=A',
        description: '@amina_creates',
        messages: messages
    },
    {
        id: 'convo-2',
        type: 'dm',
        name: 'Kwame',
        avatarUrl: 'https://placehold.co/100x100/374151/FFFFFF?text=K',
        description: '@kwame_films',
        messages: [
            { id: 'k-msg-1', author: mockUsers[2], content: 'That last post was fire 🔥', timestamp: '2024-07-22T09:00:00Z' }
        ]
    },
    {
        id: 'convo-3',
        type: 'group',
        name: 'Design Collab',
        avatarUrl: 'https://placehold.co/100x100/A855F7/FFFFFF?text=DC',
        description: 'Amina, Kwame, Chris',
        messages: [
            { id: 'g-msg-1', author: mockUsers[3], content: 'Hey team, I had an idea for the new project.', timestamp: '2024-07-21T15:30:00Z' }
        ]
    },
    {
        id: 'convo-4',
        type: 'tribe',
        name: 'Builders Tribe',
        avatarUrl: 'https://placehold.co/100x100/F97316/FFFFFF?text=B',
        description: 'General chat for all builders',
        messages: [
            { id: 't-msg-1', author: mockUsers[0], content: 'Welcome to the Builders Tribe! Lets build cool things together.', timestamp: '2024-07-20T12:00:00Z' }
        ]
    },
];
