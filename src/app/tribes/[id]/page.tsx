
'use client';

import { useEffect, useState, useActionState } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import { getTribeById, getTribeMembers, ICONS } from '@/lib/tribe-service';
import type { Tribe, Post, TribeMember, TribeMemberRole } from '@/lib/types';
import { useUser } from '@/hooks/use-user';
import { Loader2, Shield, Settings, Lock, Globe, Share2, Tag, Trophy, Archive, ShieldQuestion, Award, Users as UsersIcon, Crown, Coins } from 'lucide-react';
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

function PromoteButton({ tribeId, memberUid, currentRole }: { tribeId: string, memberUid: string, currentRole: TribeMemberRole }) {
    const { toast } = useToast();
    const [state, formAction] = useActionState(handlePromoteToElder, { message: null, error: null });

    useEffect(() => {
        if (state.error) {
            toast({ title: 'Error', description: state.error, variant: 'destructive' });
        }
        if (state.message) {
            toast({ title: 'Success!', description: state.message });
        }
    }, [state, toast]);

    const isElder = currentRole === 'elder';
    const newRole = isElder ? 'member' : 'elder';

    return (
        <form action={formAction}>
            <input type="hidden" name="tribeId" value={tribeId} />
            <input type="hidden" name="memberUid" value={memberUid} />
            <input type="hidden" name="role" value={newRole} />
            <Button type="submit" size="sm" variant={isElder ? 'secondary' : 'outline'} className="w-full">
              {isElder ? 'Demote' : 'Promote to Elder'}
            </Button>
        </form>
    );
}

function MembersTab({ tribeId, isChief }: { tribeId: string, isChief: boolean }) {
    const [members, setMembers] = useState<(TribeMember & UserProfile)[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMembers = async () => {
            setLoading(true);
            try {
                const profiles = await getTribeMembers(tribeId);
                setMembers(profiles);
            } catch (error) {
                console.error("Failed to fetch members", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMembers();
    }, [tribeId]);

    const getRoleBadge = (role: TribeMemberRole) => {
        switch(role) {
            case 'leader': return <Badge variant="default" className="bg-primary hover:bg-primary"><Crown className="h-3 w-3 mr-1" />{role}</Badge>;
            case 'elder': return <Badge variant="default" className="bg-amber-500 hover:bg-amber-500/80"><Shield className="h-3 w-3 mr-1" />{role}</Badge>;
            case 'member': return <Badge variant="secondary">{role}</Badge>;
            default: return <Badge variant="outline">{role}</Badge>
        }
    }

    if (loading) {
        return <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Members</CardTitle>
                 <CardDescription>The council and members of your tribe. As chief, you can promote members to elders.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {members.map(member => (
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
                            {isChief && member.role !== 'leader' && (
                                <PromoteButton tribeId={tribeId} memberUid={member.uid} currentRole={member.role} />
                            )}
                        </CardContent>
                    </Card>
                ))}
            </CardContent>
        </Card>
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

function TreasuryCard({ tribe }: { tribe: Tribe }) {
    const { toast } = useToast();
    const handleContribute = () => {
         toast({
            title: "Coming Soon!",
            description: `Contributing to the treasury is under development.`,
        });
    }

    return (
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Coins />
                    Tribe Treasury
                </CardTitle>
                <CardDescription>A shared pool of points for tribe events and perks.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
                <div className="text-3xl font-bold text-primary">
                    {(tribe.treasury?.points || 0).toLocaleString()} PTS
                </div>
                <Button onClick={handleContribute}>Contribute</Button>
            </CardContent>
        </Card>
    )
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
                    
                    const [posts, archived] = await Promise.all([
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

                    setTribePosts(posts.map(addTribeData));
                    setArchivedPosts(archived.map(addTribeData));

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
    
    const isChief = user?.uid === tribe.chief?.uid;
    const userRole = tribe.roles[user?.uid ?? ''];

    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1">
                <TribeHeader tribe={tribe} />
                <div className="mx-auto max-w-4xl py-8 px-4 space-y-8">
                   {isChief && <AdminControls tribe={tribe} />}

                   <TreasuryCard tribe={tribe} />

                   <Tabs defaultValue="feed" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="feed">Feed</TabsTrigger>
                            <TabsTrigger value="members">Members ({tribe.memberCount || 0})</TabsTrigger>
                            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
                             <TabsTrigger value="archives">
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
                            <MembersTab tribeId={tribe.id} isChief={isChief} />
                        </TabsContent>
                         <TabsContent value="leaderboard" className="mt-6">
                            <TribeLeaderboard members={members} chief={tribe.chief} />
                        </TabsContent>
                         <TabsContent value="archives" className="mt-6">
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
                   </Tabs>
                </div>
            </main>
        </div>
    );
}

    