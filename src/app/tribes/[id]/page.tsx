

'use client';

import { useEffect, useState, useActionState } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import { getTribeById, ICONS } from '@/lib/tribe-service';
import type { Tribe, Post } from '@/lib/types';
import { useUser } from '@/hooks/use-user';
import { Loader2, Shield, Settings, Lock, Globe, Share2, Tag, Trophy, Archive, ShieldQuestion } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { handleLeaveTribe } from '@/app/actions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PostFeed from '@/components/feed/PostFeed';
import PostFeedSkeleton from '@/components/feed/PostFeedSkeleton';
import { getPostsByTribe } from '@/lib/post-service';
import { getUserProfilesByIds, UserProfile } from '@/lib/user-service';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import TribeLeaderboard from '@/components/tribes/TribeLeaderboard';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from '@/components/ui/label';


function TribeHeader({ tribe }: { tribe: Tribe }) {
    const { user } = useUser();
    const isMember = user && tribe.members?.includes(user.uid);
    const { toast } = useToast();
    const [leaveState, leaveAction] = useActionState(handleLeaveTribe, { message: null, error: null });

    useEffect(() => {
        if (leaveState.error) {
            toast({ title: "Error leaving tribe", description: leaveState.error, variant: 'destructive' });
        }
        if (leaveState.message) {
            toast({ title: "Success", description: leaveState.message });
        }
    }, [leaveState, toast]);

    const TribeIcon = ICONS[tribe.icon as string] || ShieldQuestion;
    return (
        <div className="bg-card pt-12 pb-12 rounded-b-3xl">
            <div className="mx-auto max-w-4xl px-4">
                <div className="flex flex-col items-center gap-6 text-center">
                    <div className="p-4 bg-secondary rounded-2xl border">
                       <TribeIcon className="h-16 w-16 text-primary" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-4xl font-bold">{tribe.name}</h1>
                        <p className="text-muted-foreground max-w-2xl">{tribe.description}</p>
                        <div className="flex items-center gap-4 justify-center">
                           <Badge variant="secondary" className="flex items-center gap-2">
                                {tribe.privacy === 'private' ? <Lock className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
                                <span>{tribe.privacy === 'private' ? 'Private' : 'Public'} Tribe</span>
                           </Badge>
                             <Badge variant="secondary" className="flex items-center gap-2">
                                <Tag className="h-4 w-4" />
                                <span>{tribe.category}</span>
                           </Badge>
                           <span className="text-sm text-muted-foreground">&bull;</span>
                           <span>{tribe.memberCount || 0} members</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {isMember && user ? (
                             <form action={leaveAction}>
                                <input type="hidden" name="uid" value={user.uid} />
                                <input type="hidden" name="tribeId" value={tribe.id} />
                                <Button variant="destructive" type="submit">Leave Tribe</Button>
                            </form>
                        ) : (
                             <Button>Join Tribe</Button>
                        )}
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
                 <div className="space-y-2">
                    <Label>Tribe Totem</Label>
                    <Select defaultValue={tribe.totemIcon || ''} onValueChange={(value) => handleAction('Set Totem')}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a totem" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.keys(ICONS).map(iconName => (
                                <SelectItem key={iconName} value={iconName}>{iconName}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                 </div>
                 <Button variant="destructive" onClick={() => handleAction('Disband Tribe')}>Disband Tribe</Button>
            </CardContent>
        </Card>
    );
}

function MembersTab({ memberUids }: { memberUids: string[] }) {
    const [members, setMembers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMembers = async () => {
            setLoading(true);
            try {
                const profiles = await getUserProfilesByIds(memberUids);
                setMembers(profiles);
            } catch (error) {
                console.error("Failed to fetch members", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMembers();
    }, [memberUids]);

    if (loading) {
        return <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {members.map(member => (
                <Card key={member.uid}>
                    <CardContent className="p-4 flex items-center gap-4">
                        <Link href={`/profile/${member.username}`}>
                            <Avatar>
                                <AvatarImage src={member.photoURL} />
                                <AvatarFallback>{member.displayName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                        </Link>
                        <div>
                             <Link href={`/profile/${member.username}`}>
                                <p className="font-semibold hover:underline">{member.displayName}</p>
                             </Link>
                            <p className="text-xs text-muted-foreground">@{member.username}</p>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

function LeaderboardTab({ tribe }: { tribe: Tribe }) {
    const [gifters, setGifters] = useState<UserProfile[]>([]);
    const [creators, setCreators] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMembers = async () => {
            if (!tribe.members || tribe.members.length === 0) {
                setLoading(false);
                return;
            }
            setLoading(true);
            try {
                const profiles = await getUserProfilesByIds(tribe.members);
                // Mock data logic for now
                setGifters(profiles.slice().sort(() => 0.5 - Math.random()));
                setCreators(profiles.slice().sort(() => 0.5 - Math.random()));
            } catch (error) {
                console.error("Failed to fetch members for leaderboard", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMembers();
    }, [tribe.members]);

    if (loading) {
        return <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
    return (
        <div className="grid md:grid-cols-2 gap-8">
            <TribeLeaderboard
                title="Top Gifters"
                description="Members who have sent the most gifts this week."
                members={gifters}
                chief={tribe.chief}
                mockScoreType="gifts"
            />
            <TribeLeaderboard
                title="Top Creators"
                description="Members with the most engaging posts this week."
                members={creators}
                chief={tribe.chief}
                mockScoreType="engagement"
            />
        </div>
    );
}

function TribeNotFound() {
    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex flex-1 flex-col items-center justify-center bg-background px-4 text-center">
                <div className="flex flex-col items-center gap-4">
                    <ShieldQuestion className="h-24 w-24 text-primary" />
                    <h2 className="text-2xl font-semibold">Tribe Not Found</h2>
                    <p className="max-w-md text-muted-foreground">
                        Sorry, we couldn't find this tribe. It may have been disbanded or the link is incorrect.
                    </p>
                    <Button asChild className="mt-4">
                        <Link href="/discover">Discover Other Tribes</Link>
                    </Button>
                </div>
            </main>
        </div>
    )
}


export default function TribePage() {
    const { id } = useParams();
    const tribeId = Array.isArray(id) ? id[0] : id;
    const { user, loading: userLoading } = useUser();
    
    const [tribe, setTribe] = useState<Tribe | null>(null);
    const [tribeExists, setTribeExists] = useState<boolean | null>(null);
    const [tribePosts, setTribePosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingPosts, setLoadingPosts] = useState(true);

    useEffect(() => {
        if (!tribeId) {
            setLoading(false);
            setTribeExists(false);
            return;
        };

        const fetchTribeData = async () => {
            setLoading(true);
            setLoadingPosts(true);
            try {
                const fetchedTribe = await getTribeById(tribeId);
                if (fetchedTribe) {
                    setTribe(fetchedTribe);
                    setTribeExists(true);
                    const posts = await getPostsByTribe(fetchedTribe.id);
                    setTribePosts(posts);
                } else {
                    setTribeExists(false);
                }
            } catch (error) {
                console.error("Failed to fetch tribe", error);
                setTribeExists(false);
            } finally {
                setLoading(false);
                setLoadingPosts(false);
            }
        };
        fetchTribeData();
    }, [tribeId]);

    if (loading || userLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }
    
    if (tribeExists === false || !tribe) {
        return <TribeNotFound />;
    }
    
    const isChief = user?.uid === tribe.chief?.uid;

    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1">
                <TribeHeader tribe={tribe} />
                <div className="mx-auto max-w-4xl py-8 px-4 space-y-8">
                   {isChief && <AdminControls tribe={tribe} />}

                   <Tabs defaultValue="feed" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="feed">Feed</TabsTrigger>
                            <TabsTrigger value="members">Members ({tribe.memberCount || 0})</TabsTrigger>
                            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
                             <TabsTrigger value="archives" disabled>
                                <Archive className="mr-2 h-4 w-4" />
                                Archives
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="feed" className="mt-6">
                            {loadingPosts ? <PostFeedSkeleton /> : (
                                tribePosts.length > 0 ? (
                                    <PostFeed posts={tribePosts} onGift={() => {}} />
                                ) : (
                                     <div className="text-center py-16 text-muted-foreground">
                                        <h3 className="text-xl font-semibold">It's quiet in here...</h3>
                                        <p>Be the first to post something in the tribe!</p>
                                    </div>
                                )
                            )}
                        </TabsContent>
                        <TabsContent value="members" className="mt-6">
                            <MembersTab memberUids={tribe.members || []} />
                        </TabsContent>
                         <TabsContent value="leaderboard" className="mt-6">
                            <LeaderboardTab tribe={tribe} />
                        </TabsContent>
                         <TabsContent value="archives" className="mt-6">
                            {/* Archives Content Here */}
                        </TabsContent>
                   </Tabs>
                </div>
            </main>
        </div>
    );
}
