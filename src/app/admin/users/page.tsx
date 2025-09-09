
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserProfile, getReservedCountryAccounts } from '@/lib/user-service';
import { Loader2, Globe, Users, CheckCircle, Clock } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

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


export default function AdminUsersPage() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
        </div>
        <Tabs defaultValue="countries">
            <TabsList>
                <TabsTrigger value="countries">Country Accounts</TabsTrigger>
                <TabsTrigger value="brands" disabled>Brand Accounts</TabsTrigger>
                <TabsTrigger value="all-users" disabled>All Users</TabsTrigger>
            </TabsList>
            <TabsContent value="countries" className="mt-4">
               <CountryAccountsTab />
            </TabsContent>
        </Tabs>
    </div>
  );
}
