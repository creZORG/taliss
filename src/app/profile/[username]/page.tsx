
"use client";

import { useParams, notFound } from 'next/navigation';
import Header from '@/components/layout/Header';
import ProfileHeader from '@/components/profile/ProfileHeader';
import UserPostList from '@/components/profile/UserPostList';
import { mockUsers, mockPosts } from '@/lib/mock-data';
import type { Post } from '@/lib/types';
import { useState } from 'react';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SettingsTab from '@/components/profile/SettingsTab';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';


export default function ProfilePage() {
  const { username } = useParams();
  const [loggedInUser] = useAuthState(auth);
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
  
  // A simple check to see if the logged-in user is viewing their own profile
  const isOwnProfile = loggedInUser && user.username === 'web3lover'; // In a real app, you'd compare against loggedInUser.username

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <ProfileHeader user={user} postCount={userPosts.length} />
        <div className="mx-auto max-w-xl py-8 px-4">
            <Tabs defaultValue="posts" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="posts">Posts</TabsTrigger>
                    {isOwnProfile && <TabsTrigger value="settings">Settings</TabsTrigger>}
                </TabsList>
                <TabsContent value="posts" className="mt-6">
                    <UserPostList posts={userPosts} onGift={handleOpenGiftDialog} />
                </TabsContent>
                {isOwnProfile && (
                  <TabsContent value="settings" className="mt-6">
                    <SettingsTab />
                  </TabsContent>
                )}
            </Tabs>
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
