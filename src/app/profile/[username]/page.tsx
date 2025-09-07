
"use client";

import { useParams, notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import ProfileHeader from '@/components/profile/ProfileHeader';
import UserPostList from '@/components/profile/UserPostList';
import { mockUsers, mockPosts } from '@/lib/mock-data';
import type { Post, User } from '@/lib/types';
import { useState } from 'react';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';


export default function ProfilePage() {
  const { username } = useParams();
  const user = mockUsers.find((u) => u.username === username);
  const userPosts = mockPosts.filter((p) => p.author.username === username);
  
  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const handleOpenGiftDialog = (post: Post) => {
    setSelectedPost(post);
    setIsGiftDialogOpen(true);
  };

  if (!user) {
    notFound();
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <ProfileHeader user={user} postCount={userPosts.length} />
        <div className="mx-auto max-w-xl py-8 px-4">
            <UserPostList posts={userPosts} onGift={handleOpenGiftDialog} />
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
