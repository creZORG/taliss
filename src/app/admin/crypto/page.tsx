
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Coins } from 'lucide-react';
import GasOptimizer from '@/components/gifting/GasOptimizer';

export default function AdminCryptoPage() {

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Crypto Management</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <div className="col-span-4 lg:col-span-3">
                 <GasOptimizer />
            </div>
            <Card className="col-span-4 lg:col-span-4">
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
        </div>
    </div>
  );
}
