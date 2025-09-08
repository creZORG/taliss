
'use client';

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import { getTribeById } from '@/lib/tribe-service';
import type { Tribe } from '@/lib/types';
import { useUser } from '@/hooks/use-user';
import { Loader2, Shield, Gem, Leaf, Rocket, Users, Swords, Settings, Lock, Globe, Share2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

const ICONS: { [key: string]: React.ElementType } = {
  Rocket,
  Shield,
  Gem,
  Leaf,
  Users,
  Swords,
};

function TribeHeader({ tribe }: { tribe: Tribe }) {
    const TribeIcon = ICONS[tribe.icon as string] || Rocket;
    return (
        <div className="bg-card pt-12 pb-12 rounded-b-3xl">
            <div className="mx-auto max-w-4xl px-4">
                <div className="flex flex-col items-center gap-6 text-center">
                    <div className="p-4 bg-secondary rounded-2xl border">
                       <TribeIcon className="h-16 w-16 text-primary" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-4xl font-bold">{tribe.name}</h1>
                        <p className="text-muted-foreground flex items-center gap-2 justify-center">
                           {tribe.privacy === 'private' ? <Lock className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
                           <span>{tribe.privacy === 'private' ? 'Private' : 'Public'} Tribe</span>
                           <span className="text-sm text-muted-foreground">&bull;</span>
                           <span>{tribe.memberCount || 0} members</span>
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button>Join Tribe</Button>
                        <Button variant="outline">
                            <Share2 className="mr-2"/>
                            Share
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

function AdminControls({ tribe }: { tribe: Tribe }) {
    const { toast } = useToast();
    
    const handleAction = (actionName: string) => {
        toast({
            title: "Coming Soon!",
            description: `${actionName} functionality is under development.`,
        });
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Settings />
                    Admin Controls
                </CardTitle>
                <CardDescription>Manage your tribe's settings and members.</CardDescription>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                 <Button variant="outline" onClick={() => handleAction('Change Icon')}>Change Icon</Button>
                 <Button variant="outline" onClick={() => handleAction('Change Privacy')}>Change Privacy</Button>
                 <Button variant="outline" onClick={() => handleAction('Appoint Leaders')}>Appoint Leaders</Button>
                 <Button variant="outline" onClick={() => handleAction('Invite Members')}>Invite Members</Button>
                 <Button variant="outline" onClick={() => handleAction('View Analytics')}>View Analytics</Button>
                 <Button variant="destructive" onClick={() => handleAction('Disband Tribe')}>Disband Tribe</Button>
            </CardContent>
        </Card>
    );
}

export default function TribePage() {
    const { id } = useParams();
    const tribeId = Array.isArray(id) ? id[0] : id;
    const { user, loading: userLoading } = useUser();
    
    const [tribe, setTribe] = useState<Tribe | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!tribeId) return;

        const fetchTribe = async () => {
            setLoading(true);
            try {
                const fetchedTribe = await getTribeById(tribeId);
                setTribe(fetchedTribe);
            } catch (error) {
                console.error("Failed to fetch tribe", error);
                setTribe(null);
            } finally {
                setLoading(false);
            }
        };
        fetchTribe();
    }, [tribeId]);

    if (loading || userLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }
    
    if (!tribe) {
        notFound();
    }
    
    const isChief = user?.uid === tribe.chief?.uid;

    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1">
                <TribeHeader tribe={tribe} />
                <div className="mx-auto max-w-4xl py-8 px-4 space-y-8">
                   {isChief && <AdminControls tribe={tribe} />}
                    <Separator />
                    {/* Placeholder for tribe feed/content */}
                     <Card>
                        <CardHeader>
                            <CardTitle>Tribe Feed</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground text-center py-16">
                                Tribe posts and content will appear here.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
