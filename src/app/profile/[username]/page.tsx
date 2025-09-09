

"use client";

import { useParams, notFound, useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import ProfileHeader from '@/components/profile/ProfileHeader';
import UserPostList from '@/components/profile/UserPostList';
import type { Post, Tribe } from '@/lib/types';
import { useState, useEffect } from 'react';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SettingsTab from '@/components/profile/SettingsTab';
import { useUser } from '@/hooks/use-user';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Lock, UserX, BarChart3, Users, Coins, Building } from 'lucide-react';
import { UserProfile, getUserProfileByUsername } from '@/lib/user-service';
import { getPostsByAuthor } from '@/lib/post-service';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getTribeById } from '@/lib/tribe-service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function TribeStatsCard({ tribe }: { tribe: Tribe }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    <Link href={`/tribes/${tribe.id}`} className="hover:underline">
                        {tribe.name} Stats
                    </Link>
                </CardTitle>
                <CardDescription>An overview of the user's tribe.</CardDescription>
            </CardHeader>
             <CardContent className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{tribe.memberCount}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Treasury Balance</CardTitle>
                        <Coins className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{(tribe.treasury?.points || 0).toLocaleString()} PTS</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Global Rank</CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">#12</div>
                        <p className="text-xs text-muted-foreground">Coming soon</p>
                    </CardContent>
                </Card>
            </CardContent>
        </Card>
    );
}

function BrandAffiliations({ user }: { user: UserProfile }) {
    if (user.accountType !== 'brand' || !user.affiliations || user.affiliations.length === 0) {
        return null;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Building /> Affiliations</CardTitle>
                <CardDescription>Official accounts affiliated with {user.displayName}.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
                {/* Affiliation list will be implemented later */}
                <p className="text-muted-foreground text-sm">Affiliation management coming soon.</p>
            </CardContent>
        </Card>
    )
}


export default function ProfilePage() {
  const params = useParams();
  const username = Array.isArray(params.username) ? params.username[0] : params.username;
  const { user: loggedInUser, profile: loggedInUserProfile, loading: authLoading } = useUser();
  const router = useRouter();

  const [displayedUser, setDisplayedUser] = useState<UserProfile | null>(null);
  const [userTribe, setUserTribe] = useState<Tribe | null>(null);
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

          if (user.tribe?.id) {
            const tribe = await getTribeById(user.tribe.id);
            setUserTribe(tribe);
          } else {
            setUserTribe(null);
          }

        } else {
          setDisplayedUser(null);
          setUserTribe(null);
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
     return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex flex-1 flex-col items-center justify-center bg-background px-4 text-center">
                <div className="flex flex-col items-center gap-4">
                    <UserX className="h-24 w-24 text-primary" />
                    <h2 className="text-2xl font-semibold">User Not Found</h2>
                    <p className="max-w-md text-muted-foreground">
                        Sorry, we couldn't find a user with the username "@{username}". They may have changed their username or deleted their account.
                    </p>
                    <Button asChild className="mt-4">
                        <Link href="/">Go Back Home</Link>
                    </Button>
                </div>
            </main>
        </div>
    )
  }

  const isFollowing = loggedInUserProfile?.following?.includes(displayedUser.uid) ?? false;
  const canViewPosts = !displayedUser.isPrivate || isFollowing || isOwnProfile;


  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1">
        <ProfileHeader user={displayedUser} postCount={userPosts.length} />
        <div className="mx-auto max-w-xl py-8 px-4 space-y-8">
            {userTribe && <TribeStatsCard tribe={userTribe} />}
            <BrandAffiliations user={displayedUser} />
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
