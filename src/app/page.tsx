
"use client";

import { useState } from 'react';
import type { Post as PostType } from '@/lib/types';
import Header from '@/components/layout/Header';
import PostFeed from '@/components/feed/PostFeed';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { mockMovements, mockPosts, mockUser, mockUsers } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Bell, Bookmark, Compass, Flame, Home as HomeIcon, Mail, PlusCircle, Users, LogIn } from 'lucide-react';
import Link from 'next/link';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostType | null>(null);
  const [user, loading] = useAuthState(auth);
  const { toast } = useToast();

  const handleOpenGiftDialog = (post: PostType) => {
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

  if (loading) {
    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
            <div className="text-primary">Loading...</div>
        </div>
    )
  }

  if (!user) {
    return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background text-foreground text-center p-4">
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
        </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <Header />
      <div className="flex flex-1">
        <aside className="hidden w-64 flex-col border-r border-border p-4 lg:flex">
            <nav className="flex flex-col gap-2">
                <Button variant="ghost" className="justify-start gap-2"><HomeIcon /> Home</Button>
                <Button variant="ghost" className="justify-start gap-2"><Compass /> Explore</Button>
                <Button variant="ghost" className="justify-start gap-2"><Bell /> Notifications</Button>
                <Button variant="ghost" className="justify-start gap-2"><Mail /> Messages</Button>
                <Button variant="ghost" className="justify-start gap-2"><Bookmark /> Bookmarks</Button>
                <Button variant="ghost" className="justify-start gap-2"><Users /> Communities</Button>
                <Link href={`/profile/${mockUser.username}`}>
                  <Button variant="ghost" className="justify-start gap-2 w-full"><Avatar className="h-6 w-6"><AvatarImage src={mockUser.profilePicUrl} /></Avatar> Profile</Button>
                </Link>
            </nav>
            <Button className="mt-4 w-full bg-primary text-primary-foreground">Create Post</Button>
        </aside>
        <main className="flex-1 px-4 py-8 md:px-8">
            <PostFeed posts={mockPosts} onGift={handleOpenGiftDialog} />
        </main>
        <aside className="hidden w-80 flex-col gap-6 border-l border-border p-4 xl:flex">
           <Card>
                <CardHeader>
                    <CardTitle>People you may know</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {mockUsers.slice(1, 4).map(user => (
                        <div key={user.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={user.profilePicUrl} />
                                    <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{user.displayName}</p>
                                    <p className="text-sm text-muted-foreground">@{user.username}</p>
                                </div>
                            </div>
                            <Button size="sm">Follow</Button>
                        </div>
                    ))}
                </CardContent>
           </Card>
           <Card>
                <CardHeader>
                    <CardTitle>Trending Movements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {mockMovements.map(movement => {
                        const MovementIcon = movement.icon;
                        return (
                            <div key={movement.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-secondary p-2 rounded-lg">
                                        <MovementIcon className="h-5 w-5 text-accent" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-primary">{movement.name}</p>
                                        <p className="text-xs text-muted-foreground">Ends {movement.endsAt}</p>
                                    </div>
                                </div>
                                <Button size="sm" variant="outline" onClick={handleJoinMovement}>Join</Button>
                            </div>
                        )
                    })}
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
      <footer className="fixed bottom-0 left-0 right-0 border-t border-border bg-background p-2 lg:hidden z-10">
          <div className="flex justify-around">
            <Button variant="ghost" size="icon"><HomeIcon /></Button>
            <Button variant="ghost" size="icon"><Compass /></Button>
            <Button variant="ghost" size="icon"><PlusCircle /></Button>
            <Button variant="ghost" size="icon"><Bell /></Button>
            <Link href={`/profile/${mockUser.username}`}>
                <Button variant="ghost" size="icon"><Avatar className="h-8 w-8"><AvatarImage src={mockUser.profilePicUrl} /></Avatar></Button>
            </Link>
          </div>
      </footer>
    </div>
  );
}
