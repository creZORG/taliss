

'use client';

import { useEffect, useState, useActionState } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import { getTribeById, getTribeMembers, ICONS } from '@/lib/tribe-service';
import type { Tribe, Post, TribeMember, TribeMemberRole } from '@/lib/types';
import { useUser } from '@/hooks/use-user';
import { Loader2, Shield, Settings, Lock, Globe, Share2, Tag, Trophy, Archive, ShieldQuestion, Award, Users as UsersIcon, Crown, Coins, Flame, Megaphone } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { handleLeaveTribe, handlePromoteToElder } from '@/app/actions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PostFeed from '@/components/feed/PostFeed';
import PostFeedSkeleton from '@/components/feed/PostFeedSkeleton';
import { getPostsByTribe, getArchivedPostsByTribe } from '@/lib/post-service';
import { UserProfile } from '@/lib/user-service';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import TribeLeaderboard from '@/components/tribes/TribeLeaderboard';
import { format } from 'date-fns';


function TribeHeader({ tribe, isChiefOrElder }: { tribe: Tribe, isChiefOrElder: boolean }) {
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
    const foundedDate = tribe.createdAt ? format(tribe.createdAt.toDate(), 'MMMM d, yyyy') : 'N/A';

    return (
        <div className="bg-gradient-to-br from-red-800 via-orange-600 to-yellow-500 text-white pt-12 pb-8">
            <div className="mx-auto max-w-4xl px-4">
                <div className="flex flex-col items-center gap-4 text-center">
                    <div className="p-2 bg-white/10 rounded-full border-4 border-white/50 shadow-neon-primary mb-2">
                       <div className="p-4 bg-background/80 rounded-full">
                           <TribeIcon className="h-16 w-16 text-primary" />
                       </div>
                    </div>
                    <div className="flex items-center gap-3">
                         <Flame className="h-8 w-8 text-white" />
                         <h1 className="text-4xl font-bold">{tribe.name}</h1>
                         <Flame className="h-8 w-8 text-white" />
                    </div>
                    <p className="text-lg text-white/80 italic">"{tribe.description}"</p>
                    <p className="text-sm text-white/60">Founded: {foundedDate}</p>

                    <div className="mt-4 flex items-center justify-center gap-4 rounded-full bg-black/30 backdrop-blur-sm px-6 py-3 text-sm">
                        <span><span className="font-bold">{tribe.memberCount.toLocaleString()}</span> Members</span>
                        <span className="text-white/30">|</span>
                        <span><span className="font-bold">#3</span> Global Rank</span>
                         <span className="text-white/30">|</span>
                        <span><span className="font-bold">1.2M</span> $NYAMA Treasury</span>
                    </div>

                    <div className="flex gap-4 mt-4">
                        {isMember && user && tribe.chiefUid !== user.uid ? (
                             <form action={leaveAction}>
                                <input type="hidden" name="uid" value={user.uid} />
                                <input type="hidden" name="tribeId" value={tribe.id} />
                                <Button variant="destructive" type="submit">Leave Tribe</Button>
                            </form>
                        ) : null }
                        {!isMember && (
                             <Button className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold">Join Tribe</Button>
                        )}
                         <Button variant="secondary" className="bg-white/90 hover:bg-white text-black">Follow</Button>
                         <Button className="bg-pink-500 hover:bg-pink-600 text-white font-bold">Gift Tribe</Button>
                         {isChiefOrElder && (
                            <Button asChild variant="outline" className="bg-white/20 hover:bg-white/30 border-white/50 text-white">
                                <Link href={`/tribes/${tribe.id}/admin`}>
                                    <Settings className="mr-2" />
                                    Manage
                                </Link>
                            </Button>
                         )}
                    </div>
                </div>
            </div>
        </div>
    )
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

function CouncilTab({ members }: { members: (TribeMember & UserProfile)[] }) {
    const chief = members.find(m => m.role === 'leader');
    const elders = members.filter(m => m.role === 'elder');
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Council of Elders</CardTitle>
                <CardDescription>The leadership of the tribe, responsible for governance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 {chief && (
                    <Card className="bg-primary/10 border-primary/20">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Crown className="text-primary"/>
                                The Chief
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                             <Link href={`/profile/${chief.username}`} className="flex items-center gap-4 group">
                                <Avatar className="h-16 w-16">
                                    <AvatarImage src={chief.photoURL} />
                                    <AvatarFallback>{chief.displayName?.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="text-xl font-bold group-hover:underline">{chief.displayName}</p>
                                    <p className="text-sm text-muted-foreground">@{chief.username}</p>
                                </div>
                            </Link>
                        </CardContent>
                    </Card>
                 )}
                 
                 {elders.length > 0 && (
                    <Card>
                         <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Shield className="text-amber-500"/>
                                The Elders
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             {elders.map(elder => (
                                 <Link href={`/profile/${elder.username}`} key={elder.uid} className="flex items-center gap-3 p-3 rounded-md bg-secondary hover:bg-secondary/80">
                                    <Avatar>
                                        <AvatarImage src={elder.photoURL} />
                                        <AvatarFallback>{elder.displayName?.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">{elder.displayName}</p>
                                        <p className="text-xs text-muted-foreground">@{elder.username}</p>
                                    </div>
                                </Link>
                             ))}
                        </CardContent>
                    </Card>
                 )}

                 {elders.length === 0 && (
                     <div className="text-center py-8 text-muted-foreground">
                        This tribe has not appointed any elders yet.
                    </div>
                 )}
            </CardContent>
        </Card>
    );
}

export default function TribePage() {
    const { id } = useParams();
    const tribeId = Array.isArray(id) ? id[0] : id;
    const { user, profile, loading: userLoading } = useUser();
    
    const [tribe, setTribe] = useState<Tribe | null>(null);
    const [tribeExists, setTribeExists] = useState<boolean | null>(null);
    const [tribePosts, setTribePosts] = useState<Post[]>([]);
    const [archivedPosts, setArchivedPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingPosts, setLoadingPosts] = useState(true);
    const [members, setMembers] = useState<(TribeMember & UserProfile)[]>([]);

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
                    
                    const [postsData, archivedData] = await Promise.all([
                        getPostsByTribe(fetchedTribe.id),
                        getArchivedPostsByTribe(fetchedTribe.id)
                    ]);

                    const addTribeData = (p: Post) => ({
                         ...p,
                        tribe: {
                            id: fetchedTribe.id,
                            name: fetchedTribe.name,
                            icon: fetchedTribe.icon,
                            totemIcon: fetchedTribe.totemIcon,
                            roles: fetchedTribe.roles
                        }
                    });

                    setTribePosts(postsData.map(addTribeData));
                    setArchivedPosts(archivedData.map(addTribeData));

                    const memberProfiles = await getTribeMembers(fetchedTribe.id);
                    setMembers(memberProfiles);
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
    
    const userRole = tribe.roles[user?.uid ?? ''];
    const isChiefOrElder = userRole === 'leader' || userRole === 'elder';

    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1">
                <TribeHeader tribe={tribe} isChiefOrElder={isChiefOrElder} />
                <div className="bg-background">
                   <Tabs defaultValue="feed" className="w-full">
                        <div className="border-b border-border sticky top-[73px] bg-background z-10">
                             <TabsList className="mx-auto max-w-4xl grid w-full grid-cols-6 h-14 rounded-none bg-transparent">
                                <TabsTrigger value="feed" className="text-base">Feed</TabsTrigger>
                                <TabsTrigger value="council" className="text-base">Council</TabsTrigger>
                                <TabsTrigger value="announcements" className="text-base">Announcements</TabsTrigger>
                                <TabsTrigger value="events" className="text-base">Events</TabsTrigger>
                                <TabsTrigger value="alliances" className="text-base">Alliances</TabsTrigger>
                                <TabsTrigger value="members" className="text-base">Members</TabsTrigger>
                            </TabsList>
                        </div>
                       
                        <div className="mx-auto max-w-4xl py-8 px-4 space-y-8">
                            <TabsContent value="feed">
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
                            <TabsContent value="members">
                               <Card>
                                    <CardHeader>
                                        <CardTitle>Members ({tribe.memberCount || 0})</CardTitle>
                                        <CardDescription>The council and members of your tribe.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                         {members.map(member => {
                                            const getRoleBadge = (role: TribeMemberRole) => {
                                                switch(role) {
                                                    case 'leader': return <Badge variant="default" className="bg-primary hover:bg-primary"><Crown className="h-3 w-3 mr-1" />{role}</Badge>;
                                                    case 'elder': return <Badge variant="default" className="bg-amber-500 hover:bg-amber-500/80"><Shield className="h-3 w-3 mr-1" />{role}</Badge>;
                                                    case 'member': return <Badge variant="secondary">{role}</Badge>;
                                                    default: return <Badge variant="outline">{role}</Badge>
                                                }
                                            }
                                            return (
                                                <Card key={member.uid}>
                                                    <CardContent className="p-4 flex flex-col gap-4">
                                                        <div className="flex items-center gap-4">
                                                            <Link href={`/profile/${member.username}`}>
                                                                <Avatar>
                                                                    <AvatarImage src={member.photoURL} />
                                                                    <AvatarFallback>{member.displayName?.charAt(0)}</AvatarFallback>
                                                                </Avatar>
                                                            </Link>
                                                            <div className="flex-1">
                                                                <Link href={`/profile/${member.username}`}>
                                                                    <p className="font-semibold hover:underline">{member.displayName}</p>
                                                                </Link>
                                                                <p className="text-xs text-muted-foreground">@{member.username}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center justify-between text-xs">
                                                            <Badge variant="outline">{member.level}</Badge>
                                                            {getRoleBadge(member.role)}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            )
                                        })}
                                    </CardContent>
                                </Card>
                            </TabsContent>
                            <TabsContent value="leaderboard">
                                <TribeLeaderboard members={members} chief={tribe.chief} />
                            </TabsContent>
                             <TabsContent value="archives">
                               {loadingPosts ? <PostFeedSkeleton /> : (
                                    archivedPosts.length > 0 ? (
                                        <PostFeed posts={archivedPosts} onGift={() => {}} />
                                    ) : (
                                         <div className="text-center py-16 text-muted-foreground">
                                            <h3 className="text-xl font-semibold">No Archived Posts</h3>
                                            <p>Leaders and Elders can archive important posts to preserve tribe history.</p>
                                        </div>
                                    )
                                )}
                            </TabsContent>
                            
                            <TabsContent value="council">
                                {loading ? <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div> : <CouncilTab members={members} />}
                            </TabsContent>
                            <TabsContent value="announcements"><div className="text-center py-16 text-muted-foreground"><Megaphone className="mx-auto h-12 w-12 mb-4" />Announcements from the Chief and Elders will appear here. This feature is coming soon.</div></TabsContent>
                            <TabsContent value="events"><div className="text-center py-16 text-muted-foreground">Events features coming soon.</div></TabsContent>
                            <TabsContent value="alliances"><div className="text-center py-16 text-muted-foreground">Alliances features coming soon.</div></TabsContent>
                        </div>
                   </Tabs>
                </div>
            </main>
        </div>
    );
}
