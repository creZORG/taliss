
"use client";

import { useState, useEffect } from 'react';
import type { Post as PostType } from '@/lib/types';
import Header from '@/components/layout/Header';
import PostFeed from '@/components/feed/PostFeed';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { mockUsers } from '@/lib/mock-data';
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
import SubHeader from '@/components/layout/SubHeader';
import { listenForUnreadConversations } from '@/lib/chat-service';
import { cn } from '@/lib/utils';
import { UserProfile } from '@/lib/user-service';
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
  const [unreadConversationsCount, setUnreadConversationsCount] = useState(0);

  useEffect(() => {
    if (user) {
        const unsubscribe = listenForUnreadConversations(user.uid, (count) => {
            setUnreadConversationsCount(count);
        });
        return () => unsubscribe();
    }
  }, [user]);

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

  const handleJoinMovement = () => {
    toast({
        title: "Backend Required",
        description: "Joining a movement requires backend integration.",
        variant: "destructive",
    });
  }

  const renderWelcomeOrLoading = () => {
    if (userLoading) {
      return (
         <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
          <Header />
           <div className="flex flex-1">
            <aside className="hidden w-64 flex-col border-r border-border p-4 lg:flex">
              <nav className="flex flex-col gap-2">
                  <Button variant="ghost" className="justify-start gap-2"><HomeIcon /> Home</Button>
                  <Button variant="ghost" className="justify-start gap-2"><Compass /> Discover</Button>
                  <Button variant="ghost" className="justify-start gap-2 w-full"><MessageSquare /> Messages</Button>
              </nav>
            </aside>
            <main className="flex-1 px-4 py-8 md:px-8">
                <PostFeedSkeleton />
            </main>
             <aside className="hidden w-80 flex-col gap-6 border-l border-border p-4 xl:flex">
               <Card>
                  <CardHeader>
                      <CardTitle>People you may know</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                           <div key={i} className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                  <Avatar>
                                      <AvatarFallback />
                                  </Avatar>
                                  <div>
                                      <p className="font-semibold" />
                                      <p className="text-sm text-muted-foreground" />
                                  </div>
                              </div>
                          </div>
                      ))}
                  </CardContent>
             </Card>
             </aside>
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
                        <CardTitle className="text-3xl font-bold text-primary">Welcome to GiftChain</CardTitle>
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

  const UnreadBadge = ({ count }: { count: number }) => {
    if (count === 0) return null;
    return (
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 flex items-center justify-center">
        <span className="relative flex h-5 w-5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex items-center justify-center rounded-full h-5 w-5 bg-accent text-xs text-accent-foreground font-bold">
              {count > 9 ? '9+' : count}
            </span>
        </span>
      </div>
    );
  }


  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <Header />
      <SubHeader />
      <div className="flex flex-1">
        <aside className="hidden w-64 flex-col border-r border-border p-4 lg:flex">
            <nav className="flex flex-col gap-2">
                <Button variant="ghost" className="justify-start gap-2"><HomeIcon /> Home</Button>
                <Link href="/discover">
                    <Button variant="ghost" className="justify-start gap-2 w-full"><Compass /> Discover</Button>
                </Link>
                <Link href="/messages" className="relative">
                    <Button variant="ghost" className="justify-start gap-2 w-full"><MessageSquare /> Messages</Button>
                     <UnreadBadge count={unreadConversationsCount} />
                </Link>
            </nav>
        </aside>
        <main className="flex-1 px-4 py-8 md:px-8">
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
        </main>
        <aside className="hidden w-80 flex-col gap-6 border-l border-border p-4 xl:flex">
           <Card>
                <CardHeader>
                    <CardTitle>People you may know</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {mockUsers.slice(1, 4).map(user => (
                        <div key={user.uid} className="flex items-center justify-between">
                            <Link href={`/profile/${user.username}`} className="flex items-center gap-3 group/suggestion">
                                <Avatar>
                                    <AvatarImage src={user.photoURL} />
                                    <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold group-hover/suggestion:underline">{user.displayName}</p>
                                    <p className="text-sm text-muted-foreground">@{user.username}</p>
                                </div>
                            </Link>
                            <Button size="sm">Follow</Button>
                        </div>
                    ))}
                </CardContent>
           </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Flame className="text-primary"/> Daily Streak</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>You're on a 3-day login streak! Keep it up. 🔥</p>
                </CardContent>
            </Card>
        </aside>
      </div>
      {selectedPost && (
        <SendGiftDialog
          isOpen={isGiftDialogOpen}
          onOpenChange={setIsGiftDialogOpen}
          post={selectedPost}
        />
      )}
      <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-background/95 backdrop-blur-sm p-2 lg:hidden z-20">
          <div className="flex justify-around">
            <Button variant="ghost" size="icon"><HomeIcon /></Button>
            <Link href="/discover">
                <Button variant="ghost" size="icon"><Compass /></Button>
            </Link>
            <div className="w-12 h-12"></div>
            <Link href="/messages" className="relative">
                <Button variant="ghost" size="icon"><MessageSquare /></Button>
                 <UnreadBadge count={unreadConversationsCount} />
            </Link>
            <Link href="/profile">
                <Button variant="ghost" size="icon"><Avatar className="h-8 w-8"><AvatarImage src={profile.photoURL!} /></Avatar></Button>
            </Link>
          </div>
      </div>
    </div>
  );
}
