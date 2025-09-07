import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Coins, ArrowUp, ArrowDown, ShoppingCart } from 'lucide-react';
import TransactionHistory from './TransactionHistory';
import { mockTransactions, mockUser } from '@/lib/mock-data';

export default function WalletDashboard() {
  const balance = 1250.75;

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="font-headline text-2xl">My Wallet</CardTitle>
            <CardDescription>
              {mockUser.walletAddress}
            </CardDescription>
          </div>
          <Coins className="h-8 w-8 text-primary" />
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="rounded-lg bg-secondary p-6">
          <div className="text-sm text-secondary-foreground">Total Balance</div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tighter">
              {balance.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
            <span className="text-lg text-muted-foreground">PTKN</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button>
            <ArrowUp className="mr-2 h-4 w-4" /> Send
          </Button>
          <Button variant="secondary">
            <ArrowDown className="mr-2 h-4 w-4" /> Receive
          </Button>
          <Button variant="secondary">
            <ShoppingCart className="mr-2 h-4 w-4" /> Buy
          </Button>
        </div>
        
        <TransactionHistory transactions={mockTransactions} />
      </CardContent>
    </Card>
  );
}
