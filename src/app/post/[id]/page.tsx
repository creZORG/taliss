
"use client";

import { useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import PostCard from '@/components/feed/PostCard';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { mockPosts } from '@/lib/mock-data';
import type { Post } from '@/lib/types';
import CommentSection from '@/components/comments/CommentSection';
import { Separator } from '@/components/ui/separator';

export default function PostDetailPage() {
  const { id } = useParams();
  const post = mockPosts.find((p) => p.id === id);

  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const handleOpenGiftDialog = (postToGift: Post) => {
    setSelectedPost(postToGift);
    setIsGiftDialogOpen(true);
  };

  if (!post) {
    notFound();
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex flex-1 flex-col items-center gap-4 p-4 md:gap-8 md:p-8">
        <div className="w-full max-w-xl">
          <PostCard post={post} onGift={handleOpenGiftDialog} isClickable={false} />
          <Separator className="my-6" />
          <CommentSection comments={post.comments || []} />
        </div>
      </main>
      <footer className="text-center py-6 px-4 text-gray-600 text-sm border-t border-gray-800 rounded-t-lg">
        © 2025 Mnyama.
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
