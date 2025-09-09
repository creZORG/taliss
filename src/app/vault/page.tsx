
'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/hooks/use-user';
import { getVaultItems, getPostsByIds } from '@/lib/post-service';
import type { Post, VaultItem } from '@/lib/types';
import PostFeedSkeleton from '@/components/feed/PostFeedSkeleton';
import { Bookmark, Image as ImageIcon, Music, Film, Clapperboard } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PostFeed from '@/components/feed/PostFeed';
import Image from 'next/image';

export default function VaultPage() {
    const { user, loading: userLoading } = useUser();
    const [vaultItems, setVaultItems] = useState<VaultItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            setLoading(true);
            const unsubscribe = getVaultItems(user.uid, (items) => {
                setVaultItems(items);
                setLoading(false);
            });
            return () => unsubscribe();
        } else if (!userLoading) {
            setLoading(false);
        }
    }, [user, userLoading]);

    const isLoading = userLoading || loading;

    const filterItems = (type: 'image' | 'video' | 'sound') => {
        return vaultItems.filter(item => item.type === type);
    }

    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1 px-4 py-8 md:px-8">
                <div className="mx-auto w-full max-w-5xl space-y-8">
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
                            <TabsTrigger value="images"><ImageIcon className="mr-2"/>Images</TabsTrigger>
                            <TabsTrigger value="videos"><Clapperboard className="mr-2"/>Videos</TabsTrigger>
                            <TabsTrigger value="sounds" disabled><Music className="mr-2"/>Sounds</TabsTrigger>
                        </TabsList>
                        <TabsContent value="all" className="mt-6">
                            {isLoading ? (
                                <VaultSkeleton />
                            ) : vaultItems.length > 0 ? (
                                <VaultGrid items={vaultItems} />
                            ) : (
                                <EmptyVaultState />
                            )}
                        </TabsContent>
                        <TabsContent value="images" className="mt-6">
                             {isLoading ? <VaultSkeleton /> : <VaultGrid items={filterItems('image')} />}
                        </TabsContent>
                         <TabsContent value="videos" className="mt-6">
                              {isLoading ? <VaultSkeleton /> : <VaultGrid items={filterItems('video')} />}
                        </TabsContent>
                    </Tabs>
                </div>
            </main>
        </div>
    );
}

const VaultGrid = ({ items }: { items: VaultItem[] }) => {
    if (items.length === 0) {
        return <EmptyVaultState message="No items of this type in your vault." />;
    }
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map(item => (
                <Card key={item.id} className="overflow-hidden aspect-square relative group">
                    <Image src={item.mediaUrl} alt="Vault item" fill className="object-cover" />
                </Card>
            ))}
        </div>
    )
}

const VaultSkeleton = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
            <Card key={i} className="overflow-hidden aspect-square bg-muted animate-pulse" />
        ))}
    </div>
);


const EmptyVaultState = ({ message }: { message?: string }) => (
    <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
        <Bookmark className="h-12 w-12 mx-auto mb-4" />
        <h3 className="text-xl font-semibold">Your Vault is Empty</h3>
        <p>{message || "Find posts you love and click the bookmark icon to save them here."}</p>
    </div>
);
