"use client";

import { useState } from 'react';
import type { Post as PostType } from '@/lib/types';
import Header from '@/components/layout/Header';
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
      <main className="flex flex-1 flex-col items-center gap-4 p-4 md:gap-8 md:p-8">
        <div className="w-full max-w-xl">
            <PostFeed posts={mockPosts} onGift={handleOpenGiftDialog} />
        </div>
      </main>
      <footer className="text-center py-6 px-4 text-gray-600 text-sm border-t border-gray-800 rounded-t-lg">
        © 2025 Mnyama. Powered by Loom Coin.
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
