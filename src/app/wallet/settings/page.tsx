
'use client';

import { 
    Fingerprint, 
    KeyRound, 
    Lock, 
    ShieldQuestion,
    WalletCards,
    Network,
    BookUser,
    Coins,
    CircleDollarSign,
    History,
    EyeOff,
    Sparkles,
    Bell,
    ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Header from '@/components/layout/Header';
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import Link from 'next/link';

export default function WalletSettingsPage() {
    const { toast } = useToast();

    const handleAction = (feature: string) => {
        toast({
            title: "Coming Soon!",
            description: `The "${feature}" feature is under construction and requires backend integration.`,
            variant: "default",
        });
    }

    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1 px-4 py-8 md:px-8">
                <div className="mx-auto w-full max-w-4xl space-y-8">
                    <div className="flex items-center gap-4">
                         <Button asChild variant="outline" size="icon">
                           <Link href="/wallet">
                                <ArrowLeft />
                           </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold">Wallet Settings</h1>
                            <p className="text-muted-foreground">Manage your wallet preferences and security.</p>
                        </div>
                    </div>
                    
                    {/* Security Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-primary"><Lock/> Security</CardTitle>
                            <CardDescription>Manage how you access your wallet and keep it safe.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <Button variant="outline" onClick={() => handleAction('View Recovery Phrase')}><ShieldQuestion className="mr-2"/>View Recovery Phrase</Button>
                            <Button variant="outline" onClick={() => handleAction('Change PIN/Password')}><KeyRound className="mr-2"/>Change PIN/Password</Button>
                             <div className="flex items-center justify-between rounded-lg border p-3">
                                <div className="flex items-center gap-3">
                                    <Fingerprint className="h-5 w-5 text-muted-foreground"/>
                                    <Label htmlFor="biometrics">Biometric Authentication</Label>
                                </div>
                                <Switch id="biometrics" onClick={() => handleAction('Biometric Authentication')} />
                            </div>
                             <div className="flex items-center justify-between rounded-lg border p-3">
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-muted-foreground text-lg">2FA</span>
                                    <Label htmlFor="2fa">Two-Factor Authentication</Label>
                                </div>
                                <Switch id="2fa" onClick={() => handleAction('2FA')} />
                            </div>
                        </CardContent>
                    </Card>

                     {/* Wallet Management */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><WalletCards/> Wallet Management</CardTitle>
                            <CardDescription>Manage multiple wallets and networks.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                             <Button variant="outline" onClick={() => handleAction('Manage Currencies')}><Coins className="mr-2"/>Manage Currencies</Button>
                            <Button variant="outline" onClick={() => handleAction('Network Settings')}><Network className="mr-2"/>Network Settings</Button>
                            <Button variant="outline" onClick={() => handleAction('Add/Import Wallet')}><WalletCards className="mr-2"/>Add/Import Wallet</Button>
                            <Button variant="outline" onClick={() => handleAction('Address Book')}><BookUser className="mr-2"/>Address Book</Button>
                        </CardContent>
                    </Card>

                    {/* Transaction Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><History/> Transactions</CardTitle>
                            <CardDescription>Customize your transaction preferences.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                           <Button variant="outline" onClick={() => handleAction('Default Gas Fees')}><Coins className="mr-2"/>Default Gas Fees</Button>
                            <Button variant="outline" onClick={() => handleAction('Default Fiat Currency')}><CircleDollarSign className="mr-2"/>Default Fiat Currency</Button>
                            <Button variant="outline" onClick={() => handleAction('Payment Limits')}><Lock className="mr-2"/>Payment Limits</Button>
                            <Button variant="outline" asChild><Link href="/wallet"><History className="mr-2"/>View History</Link></Button>
                        </CardContent>
                    </Card>

                    {/* Privacy & Display */}
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><EyeOff/> Privacy & Display</CardTitle>
                            <CardDescription>Control what you see and what others see.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                             <div className="flex items-center justify-between rounded-lg border p-3">
                                <div className="flex items-center gap-3">
                                    <EyeOff className="h-5 w-5 text-muted-foreground"/>
                                    <Label htmlFor="privacy-mode">Privacy Mode</Label>
                                </div>
                                <Switch id="privacy-mode" onClick={() => handleAction('Privacy Mode')} />
                            </div>
                            <Button variant="outline" onClick={() => handleAction('Currency Conversion')}><CircleDollarSign className="mr-2"/>Currency Conversion</Button>
                             <Button variant="outline" onClick={() => handleAction('Notification Preferences')}><Bell className="mr-2"/>Notification Preferences</Button>
                             <Button variant="outline" asChild><Link href="/profile?tab=theme"><Sparkles className="mr-2"/>Theme Options</Link></Button>
                        </CardContent>
                    </Card>

                </div>
            </main>
        </div>
    );
}
