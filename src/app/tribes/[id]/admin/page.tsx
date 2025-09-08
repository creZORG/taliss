
'use client';

import { useEffect, useState, useActionState } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import { getTribeById, getTribeMembers } from '@/lib/tribe-service';
import type { Tribe, TribeMember, TribeMemberRole } from '@/lib/types';
import { useUser } from '@/hooks/use-user';
import { Loader2, Shield, Settings, UserCog, Users, BarChart3, Coins, Swords, ShieldQuestion } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { handlePromoteToElder } from '@/app/actions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserProfile } from '@/lib/user-service';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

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
              {isElder ? 'Demote' : 'Promote'}
            </Button>
        </form>
    );
}

function MemberManagement({ tribeId }: { tribeId: string }) {
    const [members, setMembers] = useState<(TribeMember & UserProfile)[]>([]);
    const [loading, setLoading] = useState(true);
    const { user: currentUser } = useUser();
    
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
            case 'leader': return <Badge variant="default" className="bg-primary hover:bg-primary">Leader</Badge>;
            case 'elder': return <Badge variant="default" className="bg-amber-500 hover:bg-amber-500/80">Elder</Badge>;
            default: return <Badge variant="secondary">Member</Badge>;
        }
    }
    
    const getEngagementScore = (member: TribeMember) => {
        return (member.stats?.postCount || 0) * 5 + (member.stats?.likeCount || 0);
    }

    if (loading) {
        return <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    return (
         <Card>
            <CardHeader>
                <CardTitle>Member Management</CardTitle>
                 <CardDescription>Promote trusted members to Elders or demote them. Only the Chief can perform these actions.</CardDescription>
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
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!tribeId) {
            setLoading(false);
            return;
        };
        const fetchData = async () => {
            setLoading(true);
            try {
                const [tribeData, memberData] = await Promise.all([
                    getTribeById(tribeId),
                    getTribeMembers(tribeId)
                ]);
                setTribe(tribeData);
                setMembers(memberData);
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
                        <TabsList className="grid w-full grid-cols-5">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="members">Members</TabsTrigger>
                            <TabsTrigger value="council">Council</TabsTrigger>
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
                            <MemberManagement tribeId={tribe.id} />
                        </TabsContent>
                        <TabsContent value="council" className="mt-6">
                             <Card>
                                <CardHeader>
                                    <CardTitle>Council of Elders</CardTitle>
                                    <CardDescription>This is where tribe governance happens. Features like voting and proposals are coming soon.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground">Council features are in development.</p>
                                </CardContent>
                            </Card>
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

