
'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/hooks/use-user';
import { getSavedPosts, getPostsByIds } from '@/lib/post-service';
import type { Post } from '@/lib/types';
import PostFeedSkeleton from '@/components/feed/PostFeedSkeleton';
import { Bookmark, Image as ImageIcon, Music, Film } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PostFeed from '@/components/feed/PostFeed';

export default function VaultPage() {
    const { user, loading: userLoading } = useUser();
    const [savedPostIds, setSavedPostIds] = useState<string[]>([]);
    const [savedPosts, setSavedPosts] = useState<Post[]>([]);
    const [loadingPosts, setLoadingPosts] = useState(true);

    useEffect(() => {
        if (user) {
            const unsubscribe = getSavedPosts(user.uid, (postIds) => {
                setSavedPostIds(postIds);
            });
            return () => unsubscribe();
        }
    }, [user]);

    useEffect(() => {
        const fetchPosts = async () => {
            if (savedPostIds.length > 0) {
                setLoadingPosts(true);
                const posts = await getPostsByIds(savedPostIds);
                setSavedPosts(posts);
                setLoadingPosts(false);
            } else {
                setSavedPosts([]);
                setLoadingPosts(false);
            }
        };
        fetchPosts();
    }, [savedPostIds]);

    const isLoading = userLoading || loadingPosts;

    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1 px-4 py-8 md:px-8">
                <div className="mx-auto w-full max-w-4xl space-y-8">
                    <Card className="text-center bg-card/50 border-primary/20">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-3 text-3xl font-bold text-primary">
                                <Bookmark className="h-8 w-8" />
                                My Vault
                            </CardTitle>
                            <CardDescription className="text-lg">
                                Your personal arsenal of reactions, memes, and creative content.
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Tabs defaultValue="all" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="all">All</TabsTrigger>
                            <TabsTrigger value="images">Images</TabsTrigger>
                            <TabsTrigger value="videos">Videos</TabsTrigger>
                            <TabsTrigger value="sounds" disabled>Sounds</TabsTrigger>
                        </TabsList>
                        <TabsContent value="all" className="mt-6">
                            {isLoading ? (
                                <PostFeedSkeleton />
                            ) : savedPosts.length > 0 ? (
                                <PostFeed posts={savedPosts} onGift={() => {}} />
                            ) : (
                                <EmptyVaultState />
                            )}
                        </TabsContent>
                        <TabsContent value="images" className="mt-6">
                             <EmptyVaultState message="You haven't saved any images yet." />
                        </TabsContent>
                         <TabsContent value="videos" className="mt-6">
                             <EmptyVaultState message="You haven't saved any videos yet." />
                        </TabsContent>
                    </Tabs>
                </div>
            </main>
        </div>
    );
}

const EmptyVaultState = ({ message }: { message?: string }) => (
    <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
        <Bookmark className="h-12 w-12 mx-auto mb-4" />
        <h3 className="text-xl font-semibold">Your Vault is Empty</h3>
        <p>{message || "Find posts you love and click the bookmark icon to save them here."}</p>
    </div>
);
