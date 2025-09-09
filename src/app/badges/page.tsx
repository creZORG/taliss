
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { mockBadges, mockUser } from '@/lib/mock-data';
import type { Badge } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CheckCircle, Trophy } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


const rarityStyles = {
    common: "border-gray-500/50 bg-gray-500/10 text-gray-300",
    rare: "border-blue-500/50 bg-blue-500/10 text-blue-300",
    epic: "border-purple-500/50 bg-purple-500/10 text-purple-300",
    legendary: "border-amber-500/50 bg-amber-500/10 text-amber-300",
};


function BadgeCard({ badge, isOwned }: { badge: Badge, isOwned: boolean }) {
  const rarityClass = rarityStyles[badge.rarity] || rarityStyles.common;
  
  return (
    <Card className={cn(
      "flex flex-col items-center justify-start text-center p-6 transition-all duration-300 transform-gpu",
      isOwned ? `bg-card shadow-lg border ${rarityClass}` : 'bg-secondary/50 opacity-60'
    )}>
       <div className="relative">
        <div className={cn(
            "rounded-full p-4 mb-4 border-2",
             isOwned ? `bg-card ${rarityClass}`: 'bg-muted border-border',
             isOwned && badge.rarity === 'legendary' && 'shadow-lg shadow-amber-500/20'
            )}>
                <badge.icon className={cn("h-10 w-10", isOwned ? 'text-accent' : 'text-muted-foreground')} />
        </div>
        {isOwned && (
            <CheckCircle className="absolute -top-1 -right-1 h-6 w-6 text-green-400 bg-background rounded-full p-0.5" />
        )}
      </div>

      <h3 className="text-lg font-bold text-foreground">{badge.name}</h3>
      <p className="text-sm text-muted-foreground mt-1 mb-3 flex-grow">{badge.description}</p>
      <span className={cn("text-xs font-semibold px-2 py-1 rounded-full", rarityClass, "capitalize")}>
        {badge.rarity}
      </span>
    </Card>
  );
}


export default function BadgesPage() {
    const ownedBadges = mockBadges.filter(badge => mockUser.ownedBadgeIds?.includes(badge.id));

    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1 px-4 py-8 md:px-8">
                <div className="mx-auto w-full max-w-5xl space-y-8">
                    <Card className="text-center bg-card/50 border-primary/20">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-3 text-3xl font-bold text-primary">
                                <Trophy className="h-8 w-8" />
                                Badge Centre
                            </CardTitle>
                            <CardDescription className="text-lg">
                                Showcase your achievements and milestones within the GiftChain community.
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Tabs defaultValue="all" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto">
                            <TabsTrigger value="all">All Badges</TabsTrigger>
                            <TabsTrigger value="owned">Owned ({ownedBadges.length})</TabsTrigger>
                        </TabsList>
                        <TabsContent value="all" className="mt-6">
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {mockBadges.map((badge) => (
                                    <BadgeCard key={badge.id} badge={badge} isOwned={mockUser.ownedBadgeIds?.includes(badge.id) ?? false} />
                                ))}
                            </div>
                        </TabsContent>
                        <TabsContent value="owned" className="mt-6">
                            {ownedBadges.length > 0 ? (
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {ownedBadges.map((badge) => (
                                        <BadgeCard key={badge.id} badge={badge} isOwned={true} />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 text-muted-foreground">
                                    <h3 className="text-xl font-semibold">No Badges Yet</h3>
                                    <p>Start interacting with the community to earn badges!</p>
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </main>
        </div>
    );
}
