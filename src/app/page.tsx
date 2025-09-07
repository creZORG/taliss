"use client";

import { useState } from 'react';
import type { Post as PostType } from '@/lib/types';
import Header from '@/components/layout/Header';
import WalletDashboard from '@/components/dashboard/WalletDashboard';
import PostFeed from '@/components/feed/PostFeed';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { mockPosts } from '@/lib/mock-data';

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
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <WalletDashboard />
          </div>
          <div className="lg:col-span-2">
            <PostFeed posts={mockPosts} onGift={handleOpenGiftDialog} />
          </div>
        </div>
      </main>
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
