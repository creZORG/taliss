
'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/hooks/use-user';
import { getPostsByIds } from '@/lib/post-service';
import type { Post } from '@/lib/types';
import PostFeedSkeleton from '@/components/feed/PostFeedSkeleton';
import PostFeed from '@/components/feed/PostFeed';
import { Bookmark } from 'lucide-react';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { useToast } from '@/hooks/use-toast';

const EmptyState = () => (
    <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
        <Bookmark className="h-12 w-12 mx-auto mb-4" />
        <h3 className="text-xl font-semibold">No Bookmarks Yet</h3>
        <p>Find posts you love and click the bookmark icon to save them for later.</p>
    </div>
);

export default function BookmarksPage() {
    const { user, profile, loading: userLoading } = useUser();
    const [bookmarkedPosts, setBookmarkedPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
    const [selectedPost, setSelectedPost] = useState<Post | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        if (profile?.bookmarks && profile.bookmarks.length > 0) {
            setLoading(true);
            getPostsByIds(profile.bookmarks)
                .then(setBookmarkedPosts)
                .catch(err => {
                    console.error("Failed to fetch bookmarked posts:", err);
                    toast({ title: "Error", description: "Could not load your bookmarks.", variant: "destructive" });
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
            setBookmarkedPosts([]);
        }
    }, [profile?.bookmarks, toast]);
    
    const handleOpenGiftDialog = (post: Post) => {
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

    const isLoading = userLoading || loading;

    return (
        <>
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1 px-4 py-8 md:px-8">
                <div className="mx-auto w-full max-w-xl space-y-8">
                     <Card className="text-center bg-card/50 border-primary/20">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-3 text-3xl font-bold text-primary">
                                <Bookmark className="h-8 w-8" />
                                My Bookmarks
                            </CardTitle>
                            <CardDescription className="text-lg">
                                All the posts you've saved for later.
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    {isLoading ? (
                        <PostFeedSkeleton />
                    ) : bookmarkedPosts.length > 0 ? (
                        <PostFeed posts={bookmarkedPosts} onGift={handleOpenGiftDialog} />
                    ) : (
                        <EmptyState />
                    )}
                </div>
            </main>
        </div>
         {selectedPost && (
            <SendGiftDialog
              isOpen={isGiftDialogOpen}
              onOpenChange={setIsGiftDialogOpen}
              post={selectedPost}
            />
          )}
        </>
    );
}

