
"use client";

import { useParams, notFound, useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import ProfileHeader from '@/components/profile/ProfileHeader';
import UserPostList from '@/components/profile/UserPostList';
import { mockUsers, mockPosts } from '@/lib/mock-data';
import type { Post } from '@/lib/types';
import { useState, useEffect } from 'react';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SettingsTab from '@/components/profile/SettingsTab';
import { useUser } from '@/hooks/use-user';


export default function ProfilePage() {
  const { username } = useParams();
  const { user: loggedInUser, profile, loading } = useUser();
  const router = useRouter();

  // For now, we'll continue to find the displayed user from mock data.
  // In a real app, you'd fetch this user's profile from Firestore based on the 'username' param.
  const user = mockUsers.find((u) => u.username === username);
  const userPosts = mockPosts.filter((p) => p.author.username === username);
  
  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const handleOpenGiftDialog = (post: Post) => {
    setSelectedPost(post);
    setIsGiftDialogOpen(true);
  };
  
  const [activeTab, setActiveTab] = useState("posts");

  useEffect(() => {
    const queryTab = new URLSearchParams(window.location.search).get('tab');
    if (queryTab === 'settings') {
      setActiveTab('settings');
    }
  }, []);

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading profile...</div>;
  }
  
  if (!user) {
    notFound();
  }
  
  const isOwnProfile = loggedInUser && profile && profile.username === username;

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <ProfileHeader user={user} postCount={userPosts.length} />
        <div className="mx-auto max-w-xl py-8 px-4">
            <Tabs value={activeTab} onValueChange={(value) => {
                setActiveTab(value)
                router.push(`/profile/${username}?tab=${value}`, { scroll: false });
            }} className="w-full">
                <TabsList className={cn("grid w-full", isOwnProfile ? "grid-cols-2" : "grid-cols-1")}>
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
