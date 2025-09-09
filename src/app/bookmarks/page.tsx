
'use client';

import { useEffect, useState, useMemo } from 'react';
import Header from '@/components/layout/Header';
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
    const [postsLoading, setPostsLoading] = useState(true);
    const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
    const [selectedPost, setSelectedPost] = useState<Post | null>(null);
    const { toast } = useToast();

    // Memoize the bookmarks array to prevent unnecessary re-fetches
    const bookmarks = useMemo(() => profile?.bookmarks || [], [profile?.bookmarks]);

    useEffect(() => {
        if (userLoading) {
            setPostsLoading(true);
            return;
        }

        if (bookmarks.length > 0) {
            setPostsLoading(true);
            getPostsByIds(bookmarks)
                .then(posts => {
                    // Sort posts by creation date, descending
                    const sortedPosts = posts.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
                    setBookmarkedPosts(sortedPosts);
                })
                .catch(err => {
                    console.error("Failed to fetch bookmarked posts:", err);
                    toast({ title: "Error", description: "Could not load your bookmarks.", variant: "destructive" });
                })
                .finally(() => setPostsLoading(false));
        } else {
            setBookmarkedPosts([]);
            setPostsLoading(false);
        }
    }, [bookmarks, userLoading, toast]);
    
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

    const isLoading = userLoading || postsLoading;

    return (
        <>
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1 px-4 py-8 md:px-8">
                <div className="mx-auto w-full max-w-xl space-y-8">
                     <div className="text-center space-y-2">
                        <Bookmark className="h-10 w-10 mx-auto text-primary" />
                        <h1 className="text-4xl font-bold font-headline">My Bookmarks</h1>
                        <p className="text-lg text-muted-foreground">
                            All the posts you've saved for later.
                        </p>
                    </div>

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
