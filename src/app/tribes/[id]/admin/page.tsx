
'use client';

import { useEffect, useState, useActionState } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import { getTribeById, getTribeMembers } from '@/lib/tribe-service';
import type { Post, Tribe, TribeMember, TribeMemberRole } from '@/lib/types';
import { useUser } from '@/hooks/use-user';
import { Loader2, Shield, Settings, UserCog, Users, BarChart3, Coins, Swords, ShieldQuestion, Crown, Megaphone, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { handlePromoteToElder, handleToggleAnnouncement } from '@/app/actions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserProfile } from '@/lib/user-service';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getPostsByTribe } from '@/lib/post-service';
import { format } from 'date-fns';

function PromoteButton({ tribeId, member, currentRole }: { tribeId: string, member: UserProfile, currentRole: TribeMemberRole }) {
    const { toast } = useToast();
    const [state, formAction] = useActionState(handlePromoteToElder, { message: null, error: null });
    const { user: chief } = useUser();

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

    // A chief cannot promote/demote themselves
    if (chief?.uid === member.uid) {
        return null;
    }

    return (
        <form action={formAction}>
            <input type="hidden" name="tribeId" value={tribeId} />
            <input type="hidden" name="memberUid" value={member.uid} />
            <input type="hidden" name="role" value={newRole} />
            <Button type="submit" size="sm" variant={isElder ? 'secondary' : 'outline'}>
              {isElder ? 'Demote' : 'Promote to Elder'}
            </Button>
        </form>
    );
}

function ToggleAnnouncementButton({ post, tribeId }: { post: Post, tribeId: string }) {
    const { toast } = useToast();
    const [state, formAction] = useActionState(handleToggleAnnouncement, { message: null, error: null });

    useEffect(() => {
        if (state.error) toast({ title: 'Error', description: state.error, variant: 'destructive' });
        if (state.message) toast({ title: 'Success!', description: state.message });
    }, [state, toast]);
    
    return (
        <form action={formAction}>
            <input type="hidden" name="postId" value={post.id} />
            <input type="hidden" name="tribeId" value={tribeId} />
            <input type="hidden" name="isCurrentlyAnnouncement" value={String(post.isAnnouncement)} />
            <Button type="submit" size="sm" variant={post.isAnnouncement ? 'secondary' : 'outline'}>
                {post.isAnnouncement ? 'Demote' : 'Promote'}
            </Button>
        </form>
    );
}


function ContentManagement({ tribeId, posts }: { tribeId: string, posts: Post[] }) {
    return (
         <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Megaphone /> Manage Content</CardTitle>
                <CardDescription>Promote important posts to make them official announcements for the whole tribe.</CardDescription>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Post</TableHead>
                            <TableHead>Author</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {posts.map(post => (
                            <TableRow key={post.id}>
                                <TableCell>
                                    <Link href={`/post/${post.id}`} className="hover:underline">
                                        <p className="font-medium truncate max-w-xs">{post.title || post.content}</p>
                                        <p className="text-xs text-muted-foreground">{format(post.createdAt.toDate(), 'PP')}</p>
                                    </Link>
                                </TableCell>
                                <TableCell>
                                    <Link href={`/profile/${post.author.username}`} className="flex items-center gap-2 group">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={post.author.photoURL} />
                                            <AvatarFallback>{post.author.displayName?.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <span className="font-semibold group-hover:underline">{post.author.displayName}</span>
                                    </Link>
                                </TableCell>
                                <TableCell>
                                    {post.isAnnouncement && <Badge className="bg-accent hover:bg-accent/80">Announcement</Badge>}
                                </TableCell>
                                <TableCell className="text-right">
                                    <ToggleAnnouncementButton post={post} tribeId={tribeId} />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                 </Table>
                 {posts.length === 0 && <p className="text-center py-4 text-muted-foreground">No posts in this tribe yet.</p>}
            </CardContent>
        </Card>
    )
}


function CouncilManagement({ tribeId, members }: { tribeId: string, members: (TribeMember & UserProfile)[] }) {
    const chief = members.find(m => m.role === 'leader');
    const elders = members.filter(m => m.role === 'elder');
    const regularMembers = members.filter(m => m.role !== 'leader' && m.role !== 'elder');

    return (
        <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Appoint Elders</CardTitle>
                        <CardDescription>Promote trusted members to help you manage the tribe.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Member</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {regularMembers.map(member => (
                                    <TableRow key={member.uid}>
                                        <TableCell>
                                            <Link href={`/profile/${member.username}`} className="flex items-center gap-4 group">
                                                <Avatar>
                                                    <AvatarImage src={member.photoURL} />
                                                    <AvatarFallback>{member.displayName?.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-semibold group-hover:underline">{member.displayName}</p>
                                                    <p className="text-xs text-muted-foreground">@{member.username}</p>
                                                </div>
                                            </Link>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <PromoteButton tribeId={tribeId} member={member} currentRole={member.role} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                         {regularMembers.length === 0 && (
                            <p className="text-muted-foreground text-center py-4">No members to promote.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
            <div className="space-y-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>Current Council</CardTitle>
                         <CardDescription>The leaders of your tribe.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {chief && (
                             <div className="flex items-center justify-between p-2 rounded-md bg-secondary">
                                <Link href={`/profile/${chief.username}`} className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={chief.photoURL} />
                                        <AvatarFallback>{chief.displayName?.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">{chief.displayName}</p>
                                        <p className="text-xs text-muted-foreground">@{chief.username}</p>
                                    </div>
                                </Link>
                                <Badge variant="default" className="bg-primary hover:bg-primary"><Crown className="h-3 w-3 mr-1" />Leader</Badge>
                            </div>
                        )}
                        {elders.map(elder => (
                            <div key={elder.uid} className="flex items-center justify-between p-2 rounded-md bg-secondary">
                                <Link href={`/profile/${elder.username}`} className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={elder.photoURL} />
                                        <AvatarFallback>{elder.displayName?.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">{elder.displayName}</p>
                                        <p className="text-xs text-muted-foreground">@{elder.username}</p>
                                    </div>
                                </Link>
                                <PromoteButton tribeId={tribeId} member={elder} currentRole={elder.role} />
                            </div>
                        ))}
                         {elders.length === 0 && (
                            <p className="text-muted-foreground text-center py-4">No elders appointed yet.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function MemberManagement({ tribeId, members }: { tribeId: string, members: (TribeMember & UserProfile)[] }) {
    const getRoleBadge = (role: TribeMemberRole) => {
        switch(role) {
            case 'leader': return <Badge variant="default" className="bg-primary hover:bg-primary">Leader</Badge>;
            case 'elder': return <Badge variant="default" className="bg-amber-500 hover:bg-amber-500/80">Elder</Badge>;
            default: return <Badge variant="secondary">Member</Badge>;
        }
    }
    
    const getEngagementScore = (member: TribeMember) => {
        return (member.stats?.postCount || 0) * 5 + (member.stats?.likeCount || 0);
    }


    return (
         <Card>
            <CardHeader>
                <CardTitle>Member Management</CardTitle>
                 <CardDescription>View all members of your tribe.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Member</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead className="text-right">Activity Score</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {members.map(member => (
                            <TableRow key={member.uid}>
                                <TableCell>
                                    <Link href={`/profile/${member.username}`} className="flex items-center gap-4 group">
                                        <Avatar>
                                            <AvatarImage src={member.photoURL} />
                                            <AvatarFallback>{member.displayName?.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-semibold group-hover:underline">{member.displayName}</p>
                                            <p className="text-xs text-muted-foreground">@{member.username}</p>
                                        </div>
                                    </Link>
                                </TableCell>
                                <TableCell>{getRoleBadge(member.role)}</TableCell>
                                <TableCell className="text-right font-mono">{getEngagementScore(member)}</TableCell>
                                <TableCell className="text-right">
                                    <PromoteButton tribeId={tribeId} member={member} currentRole={member.role} />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}


export default function TribeAdminPage() {
    const { id } = useParams();
    const tribeId = Array.isArray(id) ? id[0] : id;
    const { user, profile, loading: userLoading } = useUser();
    
    const [tribe, setTribe] = useState<Tribe | null>(null);
    const [members, setMembers] = useState<(TribeMember & UserProfile)[]>([]);
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!tribeId) {
            setLoading(false);
            return;
        };
        const fetchData = async () => {
            setLoading(true);
            try {
                const [tribeData, memberData, postData] = await Promise.all([
                    getTribeById(tribeId),
                    getTribeMembers(tribeId),
                    getPostsByTribe(tribeId, 50) // Fetch more posts for admin panel
                ]);
                setTribe(tribeData);
                setMembers(memberData);
                setPosts(postData);
            } catch (error) {
                console.error("Failed to fetch tribe admin data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [tribeId]);

    if (loading || userLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }
    
    if (!tribe) {
        return <div>Tribe not found.</div>
    }

    const userRole = tribe.roles[user?.uid ?? ''];
    if (userRole !== 'leader') {
        return (
             <div className="flex min-h-screen w-full flex-col bg-background">
                <Header />
                <main className="flex flex-1 flex-col items-center justify-center bg-background px-4 text-center">
                    <div className="flex flex-col items-center gap-4">
                        <ShieldQuestion className="h-24 w-24 text-primary" />
                        <h2 className="text-2xl font-semibold">Access Denied</h2>
                        <p className="max-w-md text-muted-foreground">
                            You must be the Tribe Chief to access this page.
                        </p>
                        <Button asChild className="mt-4">
                            <Link href={`/tribes/${tribe.id}`}>Back to Tribe</Link>
                        </Button>
                    </div>
                </main>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1 p-4 md:p-8">
                 <div className="mx-auto max-w-6xl space-y-8">
                     <div className="space-y-2">
                        <h1 className="text-3xl font-bold">Tribe Admin Panel</h1>
                        <p className="text-muted-foreground">Manage your tribe, council, and economy.</p>
                     </div>
                     <Tabs defaultValue="overview" className="w-full">
                        <TabsList className="grid w-full grid-cols-6">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="members">Members</TabsTrigger>
                            <TabsTrigger value="council">Council</TabsTrigger>
                            <TabsTrigger value="announcements">Content</TabsTrigger>
                            <TabsTrigger value="treasury">Treasury</TabsTrigger>
                            <TabsTrigger value="diplomacy">Diplomacy</TabsTrigger>
                        </TabsList>
                        <TabsContent value="overview" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Dashboard</CardTitle>
                                    <CardDescription>A quick look at your tribe's vital statistics.</CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-4 md:grid-cols-3">
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                                            <Users className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{tribe.memberCount}</div>
                                        </CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Treasury Balance</CardTitle>
                                            <Coins className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{(tribe.treasury?.points || 0).toLocaleString()} PTS</div>
                                        </CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Global Rank</CardTitle>
                                            <BarChart3 className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">#12</div>
                                            <p className="text-xs text-muted-foreground">Coming soon</p>
                                        </CardContent>
                                    </Card>
                                </CardContent>
                            </Card>
                        </TabsContent>
                         <TabsContent value="members" className="mt-6">
                            {loading ? <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div> : <MemberManagement tribeId={tribe.id} members={members} />}
                        </TabsContent>
                        <TabsContent value="council" className="mt-6">
                             {loading ? <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div> : <CouncilManagement tribeId={tribe.id} members={members} />}
                        </TabsContent>
                        <TabsContent value="announcements" className="mt-6">
                            {loading ? <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div> : <ContentManagement tribeId={tribe.id} posts={posts} />}
                        </TabsContent>
                        <TabsContent value="treasury" className="mt-6">
                             <Card>
                                <CardHeader>
                                    <CardTitle>Treasury Management</CardTitle>
                                    <CardDescription>Manage your tribe's shared resources. Features for spending and distribution are coming soon.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground">Treasury management tools are in development.</p>
                                </CardContent>
                            </Card>
                        </TabsContent>
                         <TabsContent value="diplomacy" className="mt-6">
                             <Card>
                                <CardHeader>
                                    <CardTitle>Alliances & Diplomacy</CardTitle>
                                    <CardDescription>Form alliances and declare rivalries with other tribes. This feature is coming soon.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground">Diplomacy tools are in development.</p>
                                </CardContent>
                            </Card>
                        </TabsContent>
                   </Tabs>
                 </div>
            </main>
        </div>
    );
}

