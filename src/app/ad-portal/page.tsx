
'use client';

import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { BarChart3, Gift, Megaphone, Target, Zap } from 'lucide-react';
import Link from 'next/link';

type AdType = {
    title: string;
    description: string;
    icon: React.ElementType;
    cta: string;
}

const adTypes: AdType[] = [
    {
        title: "Sponsored Gifts",
        description: "Create custom, branded gifts that users can send to each other for free, spreading organic visibility.",
        icon: Gift,
        cta: "Create Gift Ad"
    },
    {
        title: "Sponsored Quests",
        description: "Turn your ad into a task within the Airdrop Quests system. Reward users for engaging with your brand.",
        icon: Zap,
        cta: "Create Quest Ad"
    },
    {
        title: "Sponsored Fires",
        description: "Launch a temporary, 24-hour 'Fire' that appears in user feeds, perfect for events and announcements.",
        icon: Megaphone,
        cta: "Create Fire Ad"
    },
    {
        title: "Promoted Posts",
        description: "Boost your post's visibility to a wider audience with simple, privacy-safe targeting options.",
        icon: Target,
        cta: "Promote a Post"
    }
]

export default function AdPortalPage() {
    const { toast } = useToast();

    const handleCreateAd = (adType: string) => {
        toast({
            title: "Coming Soon!",
            description: `The creation wizard for ${adType} is under construction.`,
        });
    };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8">
        <div className="mx-auto w-full max-w-5xl space-y-8">
            <Card className="overflow-hidden bg-gradient-to-br from-primary/10 to-card border-primary/30 text-center">
                <CardHeader className="p-8">
                    <h1 className="text-4xl font-bold text-primary">Mnyama Ad Portal</h1>
                    <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
                        Create ads that feel like native experiences. Engage with the community through gifts, quests, and cultural moments.
                    </p>
                </CardHeader>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Choose Your Ad Type</CardTitle>
                    <CardDescription>Select a format that best fits your campaign goals.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                   {adTypes.map(ad => (
                       <Card key={ad.title} className="flex flex-col">
                           <CardHeader className="flex-row items-start gap-4">
                                <div className="bg-primary/10 text-primary p-3 rounded-lg">
                                   <ad.icon className="h-6 w-6" />
                               </div>
                               <div>
                                    <CardTitle className="text-lg">{ad.title}</CardTitle>
                                    <CardDescription className="mt-1">{ad.description}</CardDescription>
                               </div>
                           </CardHeader>
                           <CardContent className="flex-grow flex items-end">
                                <Button className="w-full" onClick={() => handleCreateAd(ad.title)}>
                                    {ad.cta}
                                </Button>
                           </CardContent>
                       </Card>
                   ))}
                </CardContent>
            </Card>

             <Card className="border-dashed">
                <CardHeader className="text-center">
                    <CardTitle className="flex items-center justify-center gap-3"><BarChart3/> Advanced Dashboard Coming Soon</CardTitle>
                    <CardDescription>Manage your campaigns, track performance with simple, visual metrics, and understand your audience.</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                    <Button variant="outline" disabled>View Dashboard</Button>
                </CardContent>
            </Card>

        </div>
      </main>
    </div>
  );
}
