
'use client';

import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Gem, Palette, Shield, Star, Store, Verified } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from 'next/image';

const IS_POINTS_PHASE = true;
const TOKEN_SYMBOL = IS_POINTS_PHASE ? "PTKN" : "$NYAMA";

const profileItems = [
    {
        name: "Premium Profile Theme Pack",
        description: "Unlock 5 exclusive, animated profile themes to make your page stand out.",
        price: 2500,
        icon: Palette,
        image: "https://picsum.photos/seed/themes/400/200",
        dataAiHint: "abstract gradient"
    },
    {
        name: "Verified Account Badge",
        description: "Get the blue checkmark. Requires identity verification.",
        price: 10000,
        icon: Verified,
        image: "https://picsum.photos/seed/verified/400/200",
        dataAiHint: "shield checkmark"
    }
]

const badgeItems = [
    {
        name: "Giga Gifter Badge",
        description: "A legendary badge awarded for sending over 1,000 gifts.",
        price: 5000,
        icon: Star,
        rarity: "Legendary",
        image: "https://picsum.photos/seed/gifter/400/200",
        dataAiHint: "gold medal"
    },
    {
        name: "Tribe Founder Badge",
        description: "Show you're a community leader with this exclusive badge for founding a tribe.",
        price: 1500,
        icon: Shield,
        rarity: "Epic",
        image: "https://picsum.photos/seed/founder/400/200",
        dataAiHint: "crown shield"
    }
]


function ItemCard({ item }: { item: any }) {
    const { toast } = useToast();

    const handlePurchase = () => {
        toast({
            title: "Backend Required",
            description: `Purchasing "${item.name}" requires backend wallet integration.`,
            variant: "destructive",
        });
    }

    return (
        <Card className="overflow-hidden">
             <CardHeader className="p-0 relative h-32">
                <Image src={item.image} alt={item.name} layout="fill" className="object-cover" data-ai-hint={item.dataAiHint} />
            </CardHeader>
            <CardContent className="p-4">
                 <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{item.name}</CardTitle>
                    {item.rarity && (
                         <div className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">{item.rarity}</div>
                    )}
                 </div>
                <CardDescription className="mt-1 h-10">{item.description}</CardDescription>
                <div className="flex justify-between items-center mt-4">
                    <div className="text-xl font-bold text-primary">{item.price.toLocaleString()} {TOKEN_SYMBOL}</div>
                    <Button onClick={handlePurchase}>Purchase</Button>
                </div>
            </CardContent>
        </Card>
    );
}


export default function MarketplacePage() {
    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1 px-4 py-8 md:px-8">
                <div className="mx-auto w-full max-w-5xl space-y-8">
                    <Card className="text-center bg-card/50 border-primary/20">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-3 text-3xl font-bold text-primary">
                                <Store className="h-8 w-8" />
                                Mnyama Marketplace
                            </CardTitle>
                            <CardDescription className="text-lg">
                                Use your earned points to purchase exclusive digital items and profile enhancements.
                            </CardDescription>
                        </CardHeader>
                    </Card>

                     <Tabs defaultValue="profile" className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="profile">Profile Items</TabsTrigger>
                            <TabsTrigger value="badges">Badges</TabsTrigger>
                            <TabsTrigger value="tribes">Tribe Items</TabsTrigger>
                        </TabsList>
                        <TabsContent value="profile" className="mt-6">
                           <div className="grid gap-6 md:grid-cols-2">
                               {profileItems.map(item => <ItemCard key={item.name} item={item} />)}
                           </div>
                        </TabsContent>
                        <TabsContent value="badges" className="mt-6">
                             <div className="grid gap-6 md:grid-cols-2">
                               {badgeItems.map(item => <ItemCard key={item.name} item={item} />)}
                           </div>
                        </TabsContent>
                         <TabsContent value="tribes" className="mt-6">
                            <div className="text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
                                <h3 className="text-xl font-semibold">Coming Soon</h3>
                                <p>Tribe banners, custom emblems, and more will be available here.</p>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </main>
        </div>
    );
}
