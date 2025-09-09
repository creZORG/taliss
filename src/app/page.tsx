
"use client";

import { useState, useEffect } from 'react';
import type { Post as PostType } from '@/lib/types';
import Header from '@/components/layout/Header';
import PostFeed from '@/components/feed/PostFeed';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Compass, Home as HomeIcon, MessageSquare, LogIn, HeartHandshake, Rss, Shield, Flame } from 'lucide-react';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import PostFeedSkeleton from '@/components/feed/PostFeedSkeleton';
import { getFollowingPosts, getPosts, getFriendsPosts, getPostsByTribe } from '@/lib/post-service';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import FiresReel from '@/components/fires/FiresReel';

export default function Home() {
  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostType | null>(null);
  const { user, profile, loading: userLoading } = useUser();
  const { toast } = useToast();
  
  const [posts, setPosts] = useState<PostType[]>([]);
  const [followingPosts, setFollowingPosts] = useState<PostType[]>([]);
  const [friendsPosts, setFriendsPosts] = useState<PostType[]>([]);
  const [tribePosts, setTribePosts] = useState<PostType[]>([]);

  const [postsLoading, setPostsLoading] = useState(true);
  const [followingPostsLoading, setFollowingPostsLoading] = useState(false);
  const [friendsPostsLoading, setFriendsPostsLoading] = useState(false);
  const [tribePostsLoading, setTribePostsLoading] = useState(false);

  useEffect(() => {
    async function fetchPosts() {
      try {
        setPostsLoading(true);
        const fetchedPosts = await getPosts();
        setPosts(fetchedPosts);
      } catch (error) {
        console.error("Failed to fetch posts:", error);
        toast({
          title: "Error",
          description: "Could not load the feed. Please try again later.",
          variant: "destructive",
        });
      } finally {
        setPostsLoading(false);
      }
    }
    fetchPosts();
  }, [toast]);
  
  const handleTabChange = async (tab: string) => {
    if (!user || !profile) return;
    switch (tab) {
        case 'following':
            if (followingPosts.length === 0) {
                setFollowingPostsLoading(true);
                try {
                    const fetchedPosts = await getFollowingPosts(user.uid);
                    setFollowingPosts(fetchedPosts);
                } catch (error) {
                     toast({ title: "Error", description: "Could not load following feed.", variant: "destructive" });
                } finally {
                    setFollowingPostsLoading(false);
                }
            }
            break;
        case 'friends':
             if (friendsPosts.length === 0) {
                setFriendsPostsLoading(true);
                try {
                    const fetchedPosts = await getFriendsPosts(user.uid);
                    setFriendsPosts(fetchedPosts);
                } catch (error) {
                     toast({ title: "Error", description: "Could not load friends feed.", variant: "destructive" });
                } finally {
                    setFriendsPostsLoading(false);
                }
            }
            break;
        case 'tribe':
             if (profile.tribe && tribePosts.length === 0) {
                setTribePostsLoading(true);
                try {
                    const fetchedPosts = await getPostsByTribe(profile.tribe.id);
                    setTribePosts(fetchedPosts);
                } catch (error) {
                     toast({ title: "Error", description: "Could not load tribe feed.", variant: "destructive" });
                } finally {
                    setTribePostsLoading(false);
                }
            }
            break;
    }
  }


  const handleOpenGiftDialog = (post: PostType) => {
    if (!user) {
        toast({
            title: "Authentication Required",
            description: "You must be logged in to send a gift.",
            variant: "destructive",
        });
        return;
    }
    setSelectedPost(post);
    setIsGiftDialogOpen(true);
  };

  const renderWelcomeOrLoading = () => {
    if (userLoading) {
      return (
         <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
          <Header />
           <div className="flex flex-1">
            <main className="flex-1 px-4 py-8 md:px-8">
                <PostFeedSkeleton />
            </main>
          </div>
        </div>
      )
    }

    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background text-foreground text-center p-4">
            <Header />
            <main className="flex-1 flex items-center justify-center">
                <Card className="max-w-lg">
                    <CardHeader>
                        <CardTitle className="text-3xl font-bold text-primary">Welcome to Mnyama</CardTitle>
                        <CardDescription>The social gifting platform for creators.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <p>
                            It looks like you're not logged in. Please log in or sign up to view the feed and start interacting with the community.
                        </p>
                        <Button asChild size="lg">
                            <Link href="/login">
                                <LogIn className="mr-2" />
                                Login or Sign Up
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
  }

  if (!user || !profile) {
      return renderWelcomeOrLoading();
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <Header />
      <div className="flex flex-1 px-4 py-4 md:px-8 md:py-8">
        <div className="w-full">
            <FiresReel />
            <Tabs defaultValue="foryou" className="w-full" onValueChange={handleTabChange}>
                <TabsList className={cn("grid w-full max-w-xl mx-auto", profile.tribe ? "grid-cols-4" : "grid-cols-3")}>
                    <TabsTrigger value="foryou"><Flame className="mr-2"/> For You</TabsTrigger>
                    <TabsTrigger value="following"><Rss className="mr-2"/> Following</TabsTrigger>
                    <TabsTrigger value="friends"><HeartHandshake className="mr-2"/> Friends</TabsTrigger>
                    {profile.tribe && <TabsTrigger value="tribe"><Shield className="mr-2"/> My Tribe</TabsTrigger>}
                </TabsList>
                
                <div className="mt-6">
                    <TabsContent value="foryou">
                        {postsLoading ? <PostFeedSkeleton/> : (
                            posts.length > 0 ? (
                                <PostFeed posts={posts} onGift={handleOpenGiftDialog} showAds={!profile.isPremium} />
                            ) : (
                                <div className="text-center py-16 text-muted-foreground">
                                    <h3 className="text-xl font-semibold">The feed is quiet...</h3>
                                    <p>Be the first to post something or follow other users to see their posts here.</p>
                                </div>
                            )
                        )}
                    </TabsContent>
                    <TabsContent value="following">
                        {followingPostsLoading ? <PostFeedSkeleton/> : (
                            followingPosts.length > 0 ? (
                                <PostFeed posts={followingPosts} onGift={handleOpenGiftDialog} showAds={!profile.isPremium} />
                            ) : (
                                <div className="text-center py-16 text-muted-foreground">
                                    <h3 className="text-xl font-semibold">Nothing new...</h3>
                                    <p>Follow people to see their posts here.</p>
                                </div>
                            )
                        )}
                    </TabsContent>
                    <TabsContent value="friends">
                        {friendsPostsLoading ? <PostFeedSkeleton/> : (
                            friendsPosts.length > 0 ? (
                                <PostFeed posts={friendsPosts} onGift={handleOpenGiftDialog} showAds={!profile.isPremium} />
                            ) : (
                                <div className="text-center py-16 text-muted-foreground">
                                    <h3 className="text-xl font-semibold">No posts from friends yet.</h3>
                                    <p>When you and another user follow each other, you'll see their posts here.</p>
                                </div>
                            )
                        )}
                    </TabsContent>
                    {profile.tribe && (
                        <TabsContent value="tribe">
                            {tribePostsLoading ? <PostFeedSkeleton/> : (
                                tribePosts.length > 0 ? (
                                    <PostFeed posts={tribePosts} onGift={handleOpenGiftDialog} showAds={!profile.isPremium} />
                                ) : (
                                    <div className="text-center py-16 text-muted-foreground">
                                        <h3 className="text-xl font-semibold">Your tribe is quiet...</h3>
                                        <p>Be the first in your tribe to post something!</p>
                                    </div>
                                )
                            )}
                        </TabsContent>
                    )}
                </div>
            </Tabs>
        </div>
      </div>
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
