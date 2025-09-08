
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mockMovements, mockUsers } from '@/lib/mock-data';
import { Rocket, Leaf, Gem, Hash, Flame, Users, Shield, PlusCircle, Award, Swords } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import type { Movement, Tribe } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useState, useEffect, useActionState } from 'react';
import type { UserProfile } from '@/lib/user-service';
import { useUser } from '@/hooks/use-user';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import { getPublicTribes } from '@/lib/tribe-service';
import { Loader2 } from 'lucide-react';
import { handleJoinTribe } from '../actions';

const ICONS: { [key: string]: React.ElementType } = {
  Rocket,
  Shield,
  Gem,
  Leaf,
  Users,
  Swords,
};

const topics = [
    { name: '#Crypto', posts: '12.5k' },
    { name: '#DeFi', posts: '8.2k' },
    { name: '#NFTs', posts: '23.1k' },
    { name: '#Gaming', posts: '5.6k' },
    { name: '#Art', posts: '18.9k' },
    { name: '#Memes', posts: '42.0k' },
]

function MovementCard({ movement }: { movement: Movement }) {
    const { toast } = useToast();
    const MovementIcon = movement.icon;
    
    const handleJoin = () => {
        toast({
            title: "Backend Required",
            description: `Joining the ${movement.name} movement requires backend integration.`,
            variant: "destructive",
        })
    }

    return (
        <Card className="bg-accent/10 border-accent/20 overflow-hidden">
            <CardHeader className="flex flex-row items-start justify-between space-y-0 p-4 bg-accent/20">
                <div className="space-y-1">
                    <CardTitle className="text-lg font-bold flex items-center gap-2 text-accent-foreground">
                        <MovementIcon className="h-5 w-5" />
                        {movement.name}
                    </CardTitle>
                    <CardDescription className="text-xs text-accent-foreground/80">Ends {movement.endsAt}</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
                <p className="text-sm text-muted-foreground">{movement.description}</p>
                <Button className="w-full" onClick={handleJoin}>Join Movement</Button>
            </CardContent>
        </Card>
    )
}

function JoinTribeButton({ userId, tribeId }: { userId: string, tribeId: string }) {
    const [state, formAction] = useActionState(handleJoinTribe, { message: null, error: null });
    const { toast } = useToast();
    
    useEffect(() => {
        if (state.error) {
            toast({ title: 'Error', description: state.error, variant: 'destructive' });
        }
        if (state.message) {
            toast({ title: 'Success!', description: state.message });
        }
    }, [state, toast]);

    return (
        <form action={formAction}>
            <input type="hidden" name="uid" value={userId} />
            <input type="hidden" name="tribeId" value={tribeId} />
            <Button type="submit" className="w-full">
                Join Tribe
            </Button>
        </form>
    );
}

function TribeCard({ tribe, onHailChief }: { tribe: Tribe, onHailChief: (chief: UserProfile) => void }) {
    const { user, profile } = useUser();
    const TribeIcon = ICONS[tribe.icon as string] || Rocket;
    const isMember = profile?.tribe?.id === tribe.id;
    
    return (
        <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center gap-4 bg-secondary p-4">
                <div className="p-3 bg-card rounded-md">
                    <TribeIcon className="h-6 w-6 text-secondary-foreground"/>
                </div>
                <div>
                    <CardTitle className="text-xl">{tribe.name}</CardTitle>
                    <CardDescription>A tribe for builders and innovators.</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
                 <div>
                    <h4 className="font-semibold text-sm flex items-center gap-2 mb-2"><Shield className="text-primary"/> Chief</h4>
                    {tribe.chief ? (
                        <Link href={`/profile/${tribe.chief.username}`} className="flex items-center gap-3 p-2 rounded-md hover:bg-secondary">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={tribe.chief.photoURL}/>
                                <AvatarFallback>{tribe.chief.displayName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{tribe.chief.displayName}</p>
                                <p className="text-xs text-muted-foreground">@{tribe.chief.username}</p>
                            </div>
                        </Link>
                    ) : (
                         <div className="flex items-center gap-3 p-2 rounded-md">
                            <Avatar className="h-10 w-10">
                                <AvatarFallback>?</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold text-muted-foreground">No Chief</p>
                            </div>
                        </div>
                    )}
                 </div>
                 <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" className="w-full" asChild>
                        <Link href={`/tribes/${tribe.id}`}>View Tribe</Link>
                    </Button>
                    {user && tribe.chief && (
                        isMember ? (
                             <Button onClick={() => onHailChief(tribe.chief!)} className="w-full">
                                <Award className="mr-2" /> Hail Chief
                            </Button>
                        ) : (
                            <JoinTribeButton userId={user.uid} tribeId={tribe.id} />
                        )
                    )}
                 </div>
            </CardContent>
        </Card>
    )
}

function DiscoverTribesTab({ tribes, onHailChief }: { tribes: Tribe[], onHailChief: (chief: UserProfile) => void }) {
    if (tribes.length === 0) {
        return (
            <div className="text-center py-16 text-muted-foreground">
                <h3 className="text-xl font-semibold">No Public Tribes Yet</h3>
                <p>Be the first to create one!</p>
            </div>
        );
    }
    return (
        <div className="grid gap-6 md:grid-cols-2">
            {tribes.map(tribe => (
                <TribeCard key={tribe.id} tribe={tribe} onHailChief={onHailChief} />
            ))}
        </div>
    )
}

function MyTribeTab({ publicTribes, onHailChief }: { publicTribes: Tribe[], onHailChief: (chief: UserProfile) => void }) {
    const { profile } = useUser();
    
    // Check if the user is in a tribe
    const userTribe = profile?.tribe;

    if (userTribe) {
        // TODO: Show user's tribe content
        return (
            <div className="text-center py-16">
                 <h3 className="text-2xl font-bold">Welcome to {userTribe.name}</h3>
                 <p className="text-muted-foreground mb-4">View your tribe's feed, members, and more.</p>
                 <Button asChild>
                     <Link href={`/tribes/${userTribe.id}`}>Go to My Tribe</Link>
                 </Button>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <Card className="text-center p-8 border-2 border-dashed">
                <CardHeader>
                    <CardTitle className="text-2xl">You are not in a Tribe</CardTitle>
                    <CardDescription>Join a tribe to see its content, or create your own community.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button size="lg" asChild>
                        <Link href="/tribes/create"><PlusCircle className="mr-2"/> Create Your Tribe</Link>
                    </Button>
                </CardContent>
            </Card>
            <div>
                <h3 className="text-lg font-semibold mb-4">Or Join a Public Tribe</h3>
                <div className="grid gap-6 md:grid-cols-2">
                    {publicTribes.slice(0, 2).map(tribe => (
                         <TribeCard key={tribe.id} tribe={tribe} onHailChief={onHailChief} />
                    ))}
                </div>
            </div>
        </div>
    )
}


export default function DiscoverPage() {
    const { user } = useUser();
    const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
    const [giftingUser, setGiftingUser] = useState<UserProfile | null>(null);
    const [publicTribes, setPublicTribes] = useState<Tribe[]>([]);
    const [loadingTribes, setLoadingTribes] = useState(true);

    useEffect(() => {
        const fetchTribes = async () => {
            setLoadingTribes(true);
            try {
                const tribes = await getPublicTribes();
                setPublicTribes(tribes);
            } catch (error) {
                console.error("Failed to fetch public tribes", error);
            } finally {
                setLoadingTribes(false);
            }
        }
        fetchTribes();
    }, []);

    const handleHailChief = (chief: UserProfile) => {
        if (!user) return;
        setGiftingUser(chief);
        setIsGiftDialogOpen(true);
    }
    
  return (
    <>
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8">
        <div className="mx-auto w-full max-w-4xl space-y-8">
            <Card className="text-center bg-card/50 border-primary/20">
                <CardHeader>
                    <CardTitle className="flex items-center justify-center gap-3 text-3xl font-bold text-primary">
                        <Flame className="h-8 w-8" />
                        Discover
                    </CardTitle>
                    <CardDescription className="text-lg">
                        Find new topics, tribes, and movements to join.
                    </CardDescription>
                </CardHeader>
            </Card>

            <Tabs defaultValue="topics" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="topics">Topics</TabsTrigger>
                    <TabsTrigger value="tribes">Tribes</TabsTrigger>
                    <TabsTrigger value="movements">Movements</TabsTrigger>
                </TabsList>

                <TabsContent value="topics" className="mt-6">
                    <div className="grid gap-4">
                        {topics.map((topic) => (
                           <Card key={topic.name} className="hover:bg-accent/50 transition-colors">
                               <CardContent className="p-4 flex items-center justify-between">
                                   <div className="flex items-center gap-4">
                                        <div className="bg-secondary p-3 rounded-full">
                                           <Hash className="h-5 w-5 text-secondary-foreground" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-lg">{topic.name}</p>
                                            <p className="text-sm text-muted-foreground">{topic.posts} posts</p>
                                        </div>
                                   </div>
                                   <Button variant="outline" size="sm">Follow</Button>
                               </CardContent>
                           </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="tribes" className="mt-6">
                    <Tabs defaultValue="discover" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto">
                            <TabsTrigger value="my-tribe">My Tribe</TabsTrigger>
                            <TabsTrigger value="discover">Discover</TabsTrigger>
                        </TabsList>
                        <TabsContent value="my-tribe" className="mt-6">
                            {loadingTribes ? (
                                <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin" /></div>
                            ) : (
                                <MyTribeTab publicTribes={publicTribes} onHailChief={handleHailChief} />
                            )}
                        </TabsContent>
                        <TabsContent value="discover" className="mt-6">
                             {loadingTribes ? (
                                <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin" /></div>
                            ) : (
                                <DiscoverTribesTab tribes={publicTribes} onHailChief={handleHailChief} />
                            )}
                        </TabsContent>
                    </Tabs>
                </TabsContent>

                 <TabsContent value="movements" className="mt-6">
                   <div className="grid gap-6 md:grid-cols-2">
                        {mockMovements.map(movement => (
                           <MovementCard key={movement.id} movement={movement} />
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
      </main>
    </div>
    {giftingUser && (
        <SendGiftDialog
          isOpen={isGiftDialogOpen}
          onOpenChange={setIsGiftDialogOpen}
          recipient={giftingUser}
        />
      )}
    </>
  );
}

    
