
"use client";

import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import ProfileHeader from '@/components/profile/ProfileHeader';
import UserPostList from '@/components/profile/UserPostList';
import { mockPosts } from '@/lib/mock-data';
import type { Post } from '@/lib/types';
import { useState, useEffect } from 'react';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SettingsTab from '@/components/profile/SettingsTab';
import { useUser } from '@/hooks/use-user';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';


export default function ProfilePage() {
  const { user, profile, loading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();

  // For now, posts will still come from mock data.
  // TODO: Fetch user's actual posts from Firestore
  const userPosts = profile ? mockPosts.filter((p) => p.author.username === profile.username) : [];
  
  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const handleOpenGiftDialog = (post: Post) => {
    setSelectedPost(post);
    setIsGiftDialogOpen(true);
  };
  
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam || "posts");

  useEffect(() => {
    setActiveTab(tabParam || "posts");
  }, [tabParam]);

  const handleTabChange = (value: string) => {
      setActiveTab(value);
      const newPath = value === 'settings' ? `/profile?tab=settings` : `/profile`;
      // Use replace to avoid polluting browser history
      router.replace(newPath, { scroll: false });
  }

  if (loading) {
    return <ProfileSkeleton />;
  }
  
  if (!user || !profile) {
    return (
       <div className="flex min-h-screen w-full flex-col bg-background">
          <Header />
           <main className="flex-1 flex items-center justify-center p-4">
               <Card className="w-full max-w-lg text-center">
                  <CardHeader>
                      <CardTitle>Please Log In</CardTitle>
                      <CardDescription>You need to be logged in to view your profile.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <Button asChild>
                          <Link href="/login">Login</Link>
                      </Button>
                  </CardContent>
              </Card>
          </main>
       </div>
    )
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <ProfileHeader user={profile} postCount={userPosts.length} />
        <div className="mx-auto max-w-xl py-8 px-4">
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="posts">Posts</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>
                <TabsContent value="posts" className="mt-6">
                    <UserPostList posts={userPosts} onGift={handleOpenGiftDialog} />
                </TabsContent>
                <TabsContent value="settings" className="mt-6">
                    <SettingsTab />
                </TabsContent>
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

const ProfileSkeleton = () => (
    <div className="flex min-h-screen w-full flex-col bg-background">
        <Header />
        <main className="flex-1">
            {/* Skeleton for ProfileHeader */}
            <div className="bg-card pt-12 pb-12 rounded-b-3xl">
                <div className="mx-auto max-w-xl px-4">
                    <div className="flex flex-col items-center gap-6 text-center">
                        <Skeleton className="h-32 w-32 rounded-full border-4 border-border" />
                        <div className="space-y-2">
                            <Skeleton className="h-8 w-48 rounded-md" />
                            <Skeleton className="h-4 w-32 rounded-md" />
                        </div>
                        <div className="space-y-2 max-w-md">
                            <Skeleton className="h-4 w-full rounded-md" />
                            <Skeleton className="h-4 w-3/4 rounded-md" />
                        </div>
                        <div className="flex gap-4">
                            <Skeleton className="h-10 w-28 rounded-md" />
                            <Skeleton className="h-10 w-24 rounded-md" />
                        </div>
                        <Skeleton className="h-24 w-full max-w-sm rounded-lg" />
                    </div>
                </div>
            </div>
             {/* Skeleton for Tabs */}
            <div className="mx-auto max-w-xl py-8 px-4">
                <Skeleton className="h-10 w-full rounded-md" />
                <div className="mt-6 space-y-4">
                    <Skeleton className="h-64 w-full rounded-2xl" />
                    <Skeleton className="h-48 w-full rounded-2xl" />
                </div>
            </div>
        </main>
    </div>
)
