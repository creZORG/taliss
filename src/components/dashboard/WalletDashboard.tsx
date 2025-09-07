import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Coins, ArrowUp, ArrowDown, Gift, Award, Trophy } from 'lucide-react';
import TransactionHistory from './TransactionHistory';
import { mockTransactions, mockUser } from '@/lib/mock-data';
import { Separator } from '../ui/separator';

export default function WalletDashboard() {
  const points = 1250;
  const rank = 248;

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="font-headline text-2xl">My Airdrop Points</CardTitle>
            <CardDescription>
              {mockUser.walletAddress}
            </CardDescription>
          </div>
          <Award className="h-8 w-8 text-primary" />
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="rounded-lg bg-secondary p-6">
          <div className="text-sm text-secondary-foreground">Total Points</div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tighter">
              {points.toLocaleString('en-US')}
            </span>
            <span className="text-lg text-muted-foreground">PTS</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center justify-center rounded-lg bg-secondary p-4">
                <div className="text-sm text-secondary-foreground">Your Rank</div>
                <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-accent" />
                    <span className="text-2xl font-bold">#{rank}</span>
                </div>
            </div>
            <Button variant="outline" className="h-full">
                <Gift className="mr-2 h-4 w-4" /> Invite Friends
            </Button>
        </div>
        
        <Separator />

        <TransactionHistory transactions={mockTransactions} />
      </CardContent>
    </Card>
  );
}
