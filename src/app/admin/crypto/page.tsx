
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Coins, Award, Store } from 'lucide-react';
import GasOptimizer from '@/components/gifting/GasOptimizer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

function QuestsAdminTab() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Award />
                    Quest Management
                </CardTitle>
                <CardDescription>
                    Create, edit, and monitor airdrop quests for the community.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground mb-4">Quest management features are under development.</p>
                <Button variant="outline" asChild>
                    <Link href="/admin/quests">Go to Quest Dashboard</Link>
                </Button>
            </CardContent>
        </Card>
    )
}

function MarketplaceAdminTab() {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Store />
                    Marketplace Management
                </CardTitle>
                <CardDescription>
                    Add, edit, and manage items available for purchase in the marketplace.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground mb-4">Marketplace management tools are under development.</p>
                <Button variant="outline" disabled>Go to Marketplace Dashboard</Button>
            </CardContent>
        </Card>
    )
}

export default function AdminCryptoPage() {

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Crypto Management</h2>
        </div>
         <Tabs defaultValue="gas">
            <TabsList>
                <TabsTrigger value="gas">Gas Optimizer</TabsTrigger>
                <TabsTrigger value="tokenomics">Tokenomics</TabsTrigger>
                <TabsTrigger value="quests">Quests</TabsTrigger>
                <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
            </TabsList>
            <TabsContent value="gas" className="mt-4">
               <GasOptimizer />
            </TabsContent>
            <TabsContent value="tokenomics" className="mt-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                        <Coins />
                        Tokenomics
                        </CardTitle>
                        <CardDescription>
                            Manage token distribution and other economic settings.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Token management features coming soon.</p>
                    </CardContent>
                </Card>
            </TabsContent>
             <TabsContent value="quests" className="mt-4">
               <QuestsAdminTab />
            </TabsContent>
             <TabsContent value="marketplace" className="mt-4">
                <MarketplaceAdminTab />
            </TabsContent>
        </Tabs>
    </div>
  );
}

    
