import type { User, Post, Transaction, Notification } from './types';

export const mockUser: User = {
  id: 'user-1',
  username: 'web3lover',
  displayName: 'Alex',
  profilePicUrl: 'https://picsum.photos/id/237/100/100',
  'data-ai-hint': 'profile picture',
  walletAddress: '0x1234...5678',
};

export const mockUsers: User[] = [
  {
    id: 'user-2',
    username: 'cryptodev',
    displayName: 'Bella',
    profilePicUrl: 'https://picsum.photos/id/1027/100/100',
    'data-ai-hint': 'profile picture',
    walletAddress: '0xabcd...efgh',
  },
  {
    id: 'user-3',
    username: 'nftqueen',
    displayName: 'Chloe',
    profilePicUrl: 'https://picsum.photos/id/1025/100/100',
    'data-ai-hint': 'profile picture',
    walletAddress: '0xijkl...mnop',
  },
];

export const mockPosts: Post[] = [
  {
    id: 'post-1',
    author: mockUsers[0],
    content: 'Just explored the beautiful scenery on my weekend hike! Nature is the best artist. 🎨',
    mediaUrl: 'https://picsum.photos/seed/hike/600/400',
    'data-ai-hint': 'nature landscape',
    createdAt: '2h ago',
  },
  {
    id: 'post-2',
    author: mockUsers[1],
    content: 'My new setup is finally complete! Ready for some serious coding sessions. Who else loves a clean workspace?',
    mediaUrl: 'https://picsum.photos/seed/setup/600/400',
    'data-ai-hint': 'desk setup',
    createdAt: '5h ago',
  },
  {
    id: 'post-3',
    author: mockUsers[2],
    content: 'This new coffee shop has the best latte art. A perfect start to my day! ☕️',
    mediaUrl: 'https://picsum.photos/seed/coffee/600/400',
    'data-ai-hint': 'latte art',
    createdAt: '1d ago',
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
        user: mockUsers[0],
        message: 'sent you a gift of 100 tokens!',
        createdAt: '1h ago',
    },
    {
        id: 'notif-2',
        user: mockUsers[1],
        message: 'liked your post.',
        createdAt: '3h ago',
    },
    {
        id: 'notif-3',
        user: mockUsers[2],
        message: 'sent you a gift: "For the coffee! ☕️"',
        createdAt: '1d ago',
    }
];
