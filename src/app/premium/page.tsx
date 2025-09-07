
'use client';

import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Sparkles, UserCheck, Eye } from 'lucide-react';

const premiumFeatures = [
    {
        icon: Eye,
        title: "See Who Views Your Profile",
        description: "Get notified whenever another user visits your profile page."
    },
    {
        icon: UserCheck,
        title: "Premium Badge",
        description: "Stand out from the crowd with an exclusive badge next to your name."
    },
    {
        icon: Sparkles,
        title: "Advanced Customization",
        description: "Unlock additional themes and profile customization options."
    },
];

// In a real app, this would come from a global state/context or Firebase
const IS_POINTS_PHASE = true;
const PRICE = IS_POINTS_PHASE ? "5000 PTKN" : "1000 $NYAMA";

export default function PremiumPage() {
  const { toast } = useToast();

  const handleSubscribe = () => {
    toast({
        title: "Backend Required",
        description: `Subscribing requires backend integration.`,
        variant: "destructive",
    });
  }


  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8">
        <div className="mx-auto w-full max-w-3xl space-y-8">
            <Card className="overflow-hidden bg-gradient-to-br from-primary/20 to-card border-primary/50 shadow-neon-primary">
                <div className="p-8 text-center space-y-4">
                    <Sparkles className="h-12 w-12 mx-auto text-primary animate-pulse" />
                    <h1 className="text-4xl font-bold text-primary">Go Premium</h1>
                    <p className="text-muted-foreground text-xl">
                        Unlock exclusive features and show your support for the community.
                    </p>
                </div>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Premium Features</CardTitle>
                    <CardDescription>Here's what you get by upgrading to a Premium account.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6">
                   {premiumFeatures.map(feature => (
                       <div key={feature.title} className="flex items-start gap-4">
                           <div className="bg-primary/10 text-primary p-2 rounded-full">
                               <feature.icon className="h-6 w-6" />
                           </div>
                           <div>
                               <h3 className="font-semibold">{feature.title}</h3>
                               <p className="text-muted-foreground text-sm">{feature.description}</p>
                           </div>
                       </div>
                   ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Subscribe Now</CardTitle>
                    <CardDescription>Join the elite members of the Mnyama community.</CardDescription>
                </CardHeader>
                <CardContent className="text-center space-y-6">
                    <p className="text-4xl font-bold text-primary">{PRICE}</p>
                    <Button size="lg" className="w-full max-w-sm shadow-lg shadow-primary/20" onClick={handleSubscribe}>
                       <Sparkles className="mr-2"/>
                       Subscribe with {IS_POINTS_PHASE ? "Testnet Tokens" : "$NYAMA"}
                    </Button>
                    <p className="text-xs text-muted-foreground">
                        This is a one-time payment for lifetime access. Price may change in the future.
                    </p>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}

    