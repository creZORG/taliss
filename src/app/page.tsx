"use client";

import { useState } from 'react';
import type { Post as PostType } from '@/lib/types';
import Header from '@/components/layout/Header';
import PostFeed from '@/components/feed/PostFeed';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { mockPosts } from '@/lib/mock-data';
import WalletDashboard from '@/components/dashboard/WalletDashboard';
import Link from 'next/link';

export default function Home() {
  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostType | null>(null);

  const handleOpenGiftDialog = (post: PostType) => {
    setSelectedPost(post);
    setIsGiftDialogOpen(true);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PostFeed posts={mockPosts} onGift={handleOpenGiftDialog} />
          </div>
          <div className="hidden lg:block">
            <WalletDashboard />
          </div>
        </div>
      </main>
      <footer className="text-center py-6 px-4 text-gray-600 text-sm border-t border-gray-800 rounded-t-lg">
        <div className="mb-2">© 2025 Mnyama. Powered by Loom Coin.</div>
        <Link href="/admin" className="text-xs text-muted-foreground hover:text-primary">Admin Panel</Link>
      </footer>
      {selectedPost && (
        <SendGiftDialog
          isOpen={isGiftDialogOpen}
          onOpenChange={setIsGiftDialogOpen}
          post={selectedPost}
        />
      )}
    </div>
  );
}
