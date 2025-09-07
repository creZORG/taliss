
"use client";

import { useParams, notFound, useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import ProfileHeader from '@/components/profile/ProfileHeader';
import UserPostList from '@/components/profile/UserPostList';
import type { Post } from '@/lib/types';
import { useState, useEffect } from 'react';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SettingsTab from '@/components/profile/SettingsTab';
import { useUser } from '@/hooks/use-user';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Lock } from 'lucide-react';
import { UserProfile, getUserProfileByUsername } from '@/lib/user-service';
import { getPostsByAuthor } from '@/lib/post-service';


export default function ProfilePage() {
  const params = useParams();
  const username = Array.isArray(params.username) ? params.username[0] : params.username;
  const { user: loggedInUser, profile: loggedInUserProfile, loading: authLoading } = useUser();
  const router = useRouter();

  const [displayedUser, setDisplayedUser] = useState<UserProfile | null>(null);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [pageLoading, setPageLoading] = useState(true);

  const isOwnProfile = loggedInUser && displayedUser && loggedInUser.uid === displayedUser.uid;

  useEffect(() => {
    const fetchUserData = async () => {
      if (!username) return;
      setPageLoading(true);
      try {
        const user = await getUserProfileByUsername(username);
        if (user) {
          setDisplayedUser(user);
          const posts = await getPostsByAuthor(user.uid);
          setUserPosts(posts);
        } else {
          setDisplayedUser(null);
        }
      } catch (error) {
        console.error("Error fetching user data for profile page:", error);
        setDisplayedUser(null);
      } finally {
        setPageLoading(false);
      }
    };

    fetchUserData();
  }, [username]);
  
  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const handleOpenGiftDialog = (post: Post) => {
    setSelectedPost(post);
    setIsGiftDialogOpen(true);
  };
  
  const [activeTab, setActiveTab] = useState("posts");

  useEffect(() => {
    const queryTab = new URLSearchParams(window.location.search).get('tab');
    if (queryTab === 'settings' && isOwnProfile) {
      setActiveTab('settings');
    } else {
      setActiveTab('posts');
    }
  }, [isOwnProfile, username]);

  if (authLoading || pageLoading) {
    return <ProfileSkeleton />;
  }
  
  if (!displayedUser) {
    notFound();
  }

  const isFollowing = loggedInUserProfile?.following?.includes(displayedUser.uid) ?? false;
  const canViewPosts = !displayedUser.isPrivate || isFollowing || isOwnProfile;


  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <ProfileHeader user={displayedUser} postCount={userPosts.length} />
        <div className="mx-auto max-w-xl py-8 px-4">
            <Tabs value={activeTab} onValueChange={(value) => {
                setActiveTab(value)
                const newPath = value === 'settings' ? `/profile/${username}?tab=settings` : `/profile/${username}`;
                router.push(newPath, { scroll: false });
            }} className="w-full">
                <TabsList className={cn("grid w-full", isOwnProfile ? "grid-cols-2" : "grid-cols-1")}>
                    <TabsTrigger value="posts">Posts</TabsTrigger>
                    {isOwnProfile && <TabsTrigger value="settings">Settings</TabsTrigger>}
                </TabsList>
                <TabsContent value="posts" className="mt-6">
                    {canViewPosts ? (
                        <UserPostList posts={userPosts} onGift={handleOpenGiftDialog} />
                    ) : (
                        <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                             <Lock className="h-12 w-12 mx-auto mb-4" />
                            <h2 className="text-2xl font-bold text-foreground">This Account is Private</h2>
                            <p>Follow this account to see their posts.</p>
                        </div>
                    )}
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
