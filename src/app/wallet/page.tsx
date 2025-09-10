
"use client";
import { Award, ArrowLeftRight, CheckCircle, ChevronDown, Coins, Gift, Send, ShieldCheck, Star, Trophy, Wallet, Settings, KeyRound, Timer, Eye, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import TransactionHistory from "@/components/dashboard/TransactionHistory";
import { mockTransactions, mockUser } from "@/lib/mock-data";
import Header from '@/components/layout/Header';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from 'react';
import WalletLockScreen from "@/components/wallet/WalletLockScreen";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";


// In a real app, this would come from a global state/context or Firebase
const IS_POINTS_PHASE = true;

function DailyClaimCard() {
    const { toast } = useToast();
    const [claimed, setClaimed] = useState(false);

    const handleClaim = () => {
        setClaimed(true);
        toast({
            title: "Tokens Claimed!",
            description: "200 PTKN have been added to your wallet.",
        });
        // In a real app, this would trigger a backend call.
    }

    return (
        <Card className="bg-primary/10 border-primary/20">
            <CardHeader>
                <CardTitle className="text-lg">Daily Token Claim</CardTitle>
                <CardDescription>Claim your free testnet tokens every 24 hours to use for gifting.</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
                <Button size="lg" className="w-full" disabled={claimed} onClick={handleClaim}>
                    {claimed ? "Claimed for Today" : "Claim 200 PTKN"}
                </Button>
            </CardContent>
        </Card>
    );
}

function WalletSettingsTab() {
     const { toast } = useToast();

    const handleAction = (feature: string) => {
        toast({
            title: "Backend Required",
            description: `The "${feature}" feature requires backend integration.`,
            variant: "destructive",
        });
    }

    return (
        <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><KeyRound/> Security</CardTitle>
                    <CardDescription>Manage your wallet's security settings.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="lock-timer">Auto-lock timer</Label>
                        <Select defaultValue="15">
                            <SelectTrigger id="lock-timer" className="w-full">
                            <SelectValue placeholder="Set auto-lock duration" />
                            </SelectTrigger>
                            <SelectContent>
                            <SelectItem value="15">15 minutes</SelectItem>
                            <SelectItem value="60">1 hour</SelectItem>
                            <SelectItem value="never">Never</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button variant="outline" className="w-full" onClick={() => handleAction('Change Password')}>Change Password</Button>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" className="w-full">
                                <Eye className="mr-2"/>
                                Show Private Key
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Revealing your private key can compromise your account if someone else sees it. Never share it with anyone.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleAction('Show Private Key')}>I understand, show it</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Settings/> General</CardTitle>
                    <CardDescription>Manage general wallet settings.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button variant="outline" className="w-full" onClick={() => handleAction('Export History')}>
                        <Download className="mr-2"/>
                        Export Transaction History
                    </Button>
                     <p className="text-xs text-muted-foreground text-center">More settings coming soon.</p>
                </CardContent>
            </Card>
        </div>
    )
}


export default function WalletPage() {
    const { toast } = useToast();
    const [isLocked, setIsLocked] = useState(true);
    const points = 1250;
    const rank = 248;
    const nyamaBalance = 15000.00;
    const testnetTokenBalance = 500.00;

    const handleBackendRequired = () => {
        toast({
            title: "Backend Required",
            description: "This feature requires backend integration.",
            variant: "destructive",
        });
    }

    if (isLocked) {
        return (
            <div className="flex min-h-screen w-full flex-col bg-background">
                <Header />
                <main className="flex-1 flex items-center justify-center p-4">
                    <WalletLockScreen onUnlock={() => setIsLocked(false)} />
                </main>
            </div>
        )
    }

    return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8">
        <div className="mx-auto w-full max-w-4xl">
        <Card className="w-full">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Wallet className="h-8 w-8 text-primary" />
                        <div>
                            <CardTitle className="text-2xl font-bold">My Wallet</CardTitle>
                            <CardDescription>
                                {mockUser.walletAddress}
                            </CardDescription>
                        </div>
                    </div>
                    <Badge isPointsPhase={IS_POINTS_PHASE} />
                </div>
            </CardHeader>
            <CardContent className="mt-4">
                <Tabs defaultValue="testnet" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="testnet">Testnet</TabsTrigger>
                        <TabsTrigger value="mainnet">Mainnet</TabsTrigger>
                        <TabsTrigger value="settings">Settings</TabsTrigger>
                    </TabsList>
                    <TabsContent value="testnet" className="mt-6 grid gap-8 md:grid-cols-2">
                        {/* Balances Section */}
                        <div className="space-y-6">
                            <h2 className="text-lg font-semibold text-foreground">Balances & Claims</h2>
                             <DailyClaimCard />
                            <div className="space-y-4">
                                {/* Airdrop Points Card */}
                                <Card className={cn("border-2", IS_POINTS_PHASE ? "border-primary shadow-neon-primary" : "border-border")}>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardTitle className="text-sm font-medium flex items-center gap-2"><Award className="text-primary" /> Airdrop Points</CardTitle>
                                        <Trophy className="h-4 w-4 text-muted-foreground" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-4xl font-bold">{points.toLocaleString()} PTS</div>
                                        <p className="text-xs text-muted-foreground">
                                            Your current rank: #{rank}
                                        </p>
                                    </CardContent>
                                </Card>
                                {/* Main Token Card */}
                                <Card className={cn("border-2", !IS_POINTS_PHASE ? "border-primary shadow-neon-primary" : "border-border")}>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardTitle className="text-sm font-medium flex items-center gap-2"><Coins className={cn(!IS_POINTS_PHASE && "text-primary")} /> Mnyama Token</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-4xl font-bold">0.00 $NYAMA</div>
                                        <p className="text-xs text-muted-foreground">
                                            $0.00 USD
                                        </p>
                                    </CardContent>
                                </Card>
                                {/* Testnet Token Card */}
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardTitle className="text-sm font-medium flex items-center gap-2"><Gift /> Testnet Gift Tokens</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold">{testnetTokenBalance.toFixed(2)} PTKN</div>
                                        <p className="text-xs text-muted-foreground">
                                            Used for gifting during points phase
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>

                        </div>

                        {/* History and Stats Section */}
                        <div className="space-y-8">
                            <Card className="bg-card/50">
                                <CardHeader className="pb-4">
                                    <CardTitle className="flex items-center gap-2"><ShieldCheck className="text-accent" /> Identity Score</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-3xl font-bold text-accent">9.8/10</div>
                                            <p className="text-sm text-muted-foreground">Humanity Score</p>
                                        </div>
                                        <Button variant="outline" size="sm" onClick={handleBackendRequired}>View Details</Button>
                                    </div>
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        A high score increases your points multiplier. Complete quests to improve it.
                                    </p>
                                </CardContent>
                            </Card>
                            <TransactionHistory transactions={mockTransactions} />
                        </div>
                    </TabsContent>
                    <TabsContent value="mainnet" className="mt-6 grid gap-8 md:grid-cols-2">
                         {/* Balances Section (Disabled) */}
                        <div className="space-y-6 opacity-50 cursor-not-allowed">
                            <h2 className="text-lg font-semibold text-foreground">Balances</h2>
                            <div className="space-y-4">
                                <Card className="border-2 border-primary shadow-neon-primary">
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardTitle className="text-sm font-medium flex items-center gap-2"><Coins className="text-primary" /> Mnyama Token</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-4xl font-bold">{nyamaBalance.toFixed(2)} $NYAMA</div>
                                        <p className="text-xs text-muted-foreground">
                                            ${(nyamaBalance * 0.15).toFixed(2)} USD
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="flex gap-2">
                                <Button className="w-full" disabled>
                                    <Send className="mr-2" /> Withdraw
                                </Button>
                                <Button variant="secondary" className="w-full" disabled>
                                    <ArrowLeftRight className="mr-2" /> Swap
                                </Button>
                                <Button variant="secondary" className="w-full" disabled>
                                    Deposit <ChevronDown className="ml-2" />
                                </Button>
                            </div>
                            <div className="text-center text-xs text-muted-foreground pt-4">
                                Mainnet features will be enabled after the Token Generation Event (TGE). Keep earning points!
                            </div>
                        </div>

                        {/* History and Stats Section (Disabled) */}
                        <div className="space-y-8 opacity-50 cursor-not-allowed">
                             <Card className="bg-card/50">
                                <CardHeader className="pb-4">
                                    <CardTitle className="flex items-center gap-2"><ShieldCheck className="text-accent" /> Identity Score</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-3xl font-bold text-accent">9.8/10</div>
                                            <p className="text-sm text-muted-foreground">Humanity Score</p>
                                        </div>
                                        <Button variant="outline" size="sm" disabled>View Details</Button>
                                    </div>
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        A high score increases your points multiplier. Complete quests to improve it.
                                    </p>
                                </CardContent>
                            </Card>
                            <TransactionHistory transactions={[]} />
                             <div className="text-center text-xs text-muted-foreground pt-4">
                                Mainnet transaction history will appear here.
                            </div>
                        </div>
                    </TabsContent>
                    <TabsContent value="settings" className="mt-6">
                        <WalletSettingsTab />
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
        </div>
       </main>
    </div>
    )
}

function Badge({ isPointsPhase }: { isPointsPhase: boolean }) {
    return (
        <div className={cn(
            "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold border",
            isPointsPhase 
                ? "bg-primary/10 border-primary/20 text-primary" 
                : "bg-green-500/10 border-green-500/20 text-green-400"
        )}>
            {isPointsPhase ? <Star className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
            <span>
                {isPointsPhase ? 'Points Phase Active' : 'Mainnet Active'}
            </span>
        </div>
    )
}
