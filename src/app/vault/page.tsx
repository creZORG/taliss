
'use client';

import { useEffect, useState, useMemo } from 'react';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/hooks/use-user';
import { getVaultItems } from '@/lib/post-service';
import type { VaultItem } from '@/lib/types';
import { Bookmark, Image as ImageIcon, Music, Clapperboard, Search } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Image from 'next/image';
import { Input } from '@/components/ui/input';

export default function VaultPage() {
    const { user, loading: userLoading } = useUser();
    const [vaultItems, setVaultItems] = useState<VaultItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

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

    const filteredItems = useMemo(() => {
        if (!searchTerm) return vaultItems;
        return vaultItems.filter(item => 
            (item.note && item.note.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (item.category && item.category.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [vaultItems, searchTerm]);

    const filterItemsByType = (type: 'image' | 'video' | 'sound') => {
        return filteredItems.filter(item => item.type === type);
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
                        <CardContent>
                             <div className="relative max-w-lg mx-auto">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <Input 
                                    placeholder="Search your vault by note or category..." 
                                    className="pl-10 h-11 text-base"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </CardContent>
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
                            ) : filteredItems.length > 0 ? (
                                <VaultGrid items={filteredItems} />
                            ) : (
                                <EmptyVaultState message={searchTerm ? 'No items match your search.' : undefined} />
                            )}
                        </TabsContent>
                        <TabsContent value="images" className="mt-6">
                             {isLoading ? <VaultSkeleton /> : <VaultGrid items={filterItemsByType('image')} />}
                        </TabsContent>
                         <TabsContent value="videos" className="mt-6">
                              {isLoading ? <VaultSkeleton /> : <VaultGrid items={filterItemsByType('video')} />}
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
                <Card key={item.id} className="overflow-hidden aspect-square relative group bg-muted">
                    <Image src={item.mediaUrl} alt={item.note || "Vault item"} fill className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                        <p className="text-white text-xs font-semibold truncate" title={item.note}>{item.note}</p>
                        <p className="text-white/80 text-xs truncate">{item.category}</p>
                    </div>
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
        <p>{message || "Find posts you love and click the save icon to add media to your vault."}</p>
    </div>
);
