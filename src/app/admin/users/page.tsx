
'use client';

import { useState, useEffect, useActionState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserProfile, getReservedCountryAccounts, getAllUsers } from '@/lib/user-service';
import { Loader2, Globe, Users, CheckCircle, Clock, Sparkles, ShieldCheck } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { handleVerifyUser, handleTogglePremium } from '@/app/actions';
import { cn } from '@/lib/utils';
import Link from 'next/link';

function AdminUserActions({ user }: { user: UserProfile }) {
    const { toast } = useToast();
    const [verifyState, verifyAction] = useActionState(handleVerifyUser, { message: null, error: null });
    const [premiumState, premiumAction] = useActionState(handleTogglePremium, { message: null, error: null });

    useEffect(() => {
        if (verifyState.message) toast({ description: verifyState.message });
        if (verifyState.error) toast({ description: verifyState.error, variant: 'destructive' });
    }, [verifyState, toast]);

    useEffect(() => {
        if (premiumState.message) toast({ description: premiumState.message });
        if (premiumState.error) toast({ description: premiumState.error, variant: 'destructive' });
    }, [premiumState, toast]);

    return (
        <div className="flex gap-2 justify-end">
            <form action={verifyAction}>
                <input type="hidden" name="uid" value={user.uid} />
                <Button type="submit" variant="outline" size="sm" className={cn(user.isVerified && "border-blue-500 text-blue-500")}>
                    <ShieldCheck className="mr-2" />
                    {user.isVerified ? "Un-verify" : "Verify"}
                </Button>
            </form>
             <form action={premiumAction}>
                <input type="hidden" name="uid" value={user.uid} />
                <Button type="submit" variant="outline" size="sm" className={cn(user.isPremium && "border-primary text-primary")}>
                    <Sparkles className="mr-2" />
                     {user.isPremium ? "Revoke Premium" : "Make Premium"}
                </Button>
            </form>
        </div>
    )
}

function CountryAccountsTab() {
    const [accounts, setAccounts] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        setLoading(true);
        getReservedCountryAccounts()
            .then(setAccounts)
            .catch(err => {
                console.error("Failed to fetch country accounts:", err);
                toast({
                    title: "Error",
                    description: "Could not load country accounts.",
                    variant: "destructive"
                });
            })
            .finally(() => setLoading(false));
    }, [toast]);
    
    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Globe/> Inactive Country Accounts</CardTitle>
                <CardDescription>
                    These accounts are reserved by Mnyama and can be transferred to official government bodies upon request.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Country</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Followers</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                       {accounts.map(account => (
                           <TableRow key={account.uid}>
                               <TableCell className="flex items-center gap-3">
                                   <Avatar>
                                       <AvatarImage src={account.photoURL} />
                                       <AvatarFallback>{account.displayName?.charAt(0)}</AvatarFallback>
                                   </Avatar>
                                   <span className="font-medium">{account.displayName}</span>
                               </TableCell>
                               <TableCell>
                                    <Badge variant="secondary" className="text-amber-500 bg-amber-500/10 border-amber-500/20">
                                        <Clock className="mr-1 h-3 w-3" />
                                        Reserved
                                    </Badge>
                               </TableCell>
                               <TableCell>{(account.followerCount || 0).toLocaleString()}</TableCell>
                               <TableCell className="text-right">
                                   <Button variant="outline" size="sm">
                                       Manage
                                   </Button>
                               </TableCell>
                           </TableRow>
                       ))}
                    </TableBody>
                </Table>
                {accounts.length === 0 && (
                    <div className="text-center text-muted-foreground p-8">
                        <p>No reserved country accounts found.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function AllUsersTab() {
    const [accounts, setAccounts] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        setLoading(true);
        getAllUsers()
            .then(setAccounts)
            .catch(err => {
                console.error("Failed to fetch all users:", err);
                toast({
                    title: "Error",
                    description: "Could not load users.",
                    variant: "destructive"
                });
            })
            .finally(() => setLoading(false));
    }, [toast]);
    
    if (loading) {
        return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Users/> All Users</CardTitle>
                <CardDescription>
                    View and manage all registered users on the platform.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Account Type</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                       {accounts.map(account => (
                           <TableRow key={account.uid}>
                               <TableCell>
                                   <Link href={`/profile/${account.username}`} className="flex items-center gap-3 group">
                                       <Avatar>
                                           <AvatarImage src={account.photoURL} />
                                           <AvatarFallback>{account.displayName?.charAt(0)}</AvatarFallback>
                                       </Avatar>
                                        <div>
                                            <p className="font-medium group-hover:underline">{account.displayName}</p>
                                            <p className="text-xs text-muted-foreground">@{account.username}</p>
                                        </div>
                                   </Link>
                               </TableCell>
                               <TableCell>
                                    <div className="flex gap-2">
                                        {account.isVerified && <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Verified</Badge>}
                                        {account.isPremium && <Badge className="bg-primary/10 text-primary border-primary/20">Premium</Badge>}
                                        {account.role === 'admin' && <Badge variant="destructive">Admin</Badge>}
                                    </div>
                               </TableCell>
                               <TableCell className="capitalize">{account.accountType}</TableCell>
                               <TableCell className="text-right">
                                  <AdminUserActions user={account} />
                               </TableCell>
                           </TableRow>
                       ))}
                    </TableBody>
                </Table>
                {accounts.length === 0 && (
                    <div className="text-center text-muted-foreground p-8">
                        <p>No users found.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default function AdminUsersPage() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
        </div>
        <Tabs defaultValue="all-users">
            <TabsList>
                <TabsTrigger value="all-users">All Users</TabsTrigger>
                <TabsTrigger value="countries">Country Accounts</TabsTrigger>
                <TabsTrigger value="brands" disabled>Brand Accounts</TabsTrigger>
            </TabsList>
             <TabsContent value="all-users" className="mt-4">
               <AllUsersTab />
            </TabsContent>
            <TabsContent value="countries" className="mt-4">
               <CountryAccountsTab />
            </TabsContent>
        </Tabs>
    </div>
  );
}
