
"use client";

import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Award, CheckCircle, Gift, Heart, Megaphone, Milestone, Puzzle, ShieldCheck, Star, UserPlus, Zap, Clipboard, Users, Activity, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from '@/hooks/use-user';
import { Input } from '@/components/ui/input';
import { UserProfile, getReferredUsers } from '@/lib/user-service';

type QuestStatus = 'incomplete' | 'completed' | 'claimed';

type Quest = {
  id: string;
  title: string;
  description: string;
  points: string;
  icon: React.ElementType;
  href?: string;
}

type QuestCategory = {
  category: string;
  icon: React.ElementType;
  description: string;
  quests: Quest[];
}

const questData: QuestCategory[] = [
    {
        category: 'Daily Tasks',
        icon: Zap,
        description: 'Complete these tasks every day to keep earning.',
        quests: [
            { id: 'daily-login', title: 'Daily Login', description: 'Log in to your account.', points: '+20 pts', icon: CheckCircle },
            { id: 'first-post', title: 'First Post of the Day', description: 'Share your thoughts or creations.', points: '+25 pts', icon: Megaphone, href: '/' },
        ]
    },
    {
        category: 'Gifting & Social',
        icon: Gift,
        description: 'Engage with the community by gifting.',
        quests: [
            { id: 'send-gift', title: 'Send a Gift', description: 'Send a gift to a creator you admire.', points: '+10 pts / gift', icon: Gift, href: '/' },
            { id: 'receive-gift', title: 'Receive a Gift', description: 'Get rewarded when others value your content.', points: '+15 pts / gift', icon: Award },
            { id: 'like-post', title: 'Like a Post', description: 'Show appreciation for content.', points: '+2 pts', icon: Heart, href: '/' },
            { id: 'comment-post', title: 'Comment on a Post', description: 'Join the conversation.', points: '+5 pts', icon: Megaphone, href: '/' },
        ]
    },
    {
        category: 'Growth',
        icon: UserPlus,
        description: 'Help the GiftChain community grow.',
        quests: [
            { id: 'invite-friend', title: 'Invite a Friend', description: 'Invite a friend who signs up and verifies.', points: '+100 pts', icon: UserPlus },
        ]
    },
    {
        category: 'Partner Quests',
        icon: Puzzle,
        description: 'Complete tasks from our partners.',
        quests: [
            { id: 'follow-sponsor', title: 'Follow a Sponsor', description: 'Follow a sponsored account on our platform.', points: '+50 pts', icon: Star, href: '/discover' },
            { id: 'visit-partner', title: 'Visit Partner Site', description: 'Check out one of our partner\'s websites.', points: '+75 pts', icon: CheckCircle },
        ]
    },
];

const bonusData: Quest[] = [
    { id: 'early-adopter', title: 'Early Adopter', description: 'Be one of the first 1,000 users to join.', points: '+500 pts', icon: Award },
    { id: 'gifting-milestone', title: 'Gifting Milestone', description: 'Send your 10th gift.', points: '+50 pts', icon: Milestone },
    { id: 'creator-milestone', title: 'Creator Milestone', description: 'Publish your 100th post.', points: '+50 pts', icon: Milestone },
]

function QuestCard({ quest, status, onClaim }: { quest: Quest, status: QuestStatus, onClaim: () => void }) {
  const renderAction = () => {
    switch (status) {
        case 'incomplete':
            if(quest.href) {
                 return <Button size="sm" variant="outline" asChild><Link href={quest.href}>Go</Link></Button>
            }
            return <Button size="sm" variant="outline" disabled>Go</Button>
        case 'completed':
            return <Button size="sm" onClick={onClaim}>Claim Reward</Button>
        case 'claimed':
            return <Button size="sm" variant="ghost" disabled><CheckCircle className="mr-2 text-green-500" /> Claimed</Button>
    }
  }

  return (
    <Card className={cn(
        "bg-card hover:border-accent transition-colors",
        status === 'claimed' && 'bg-secondary/50 opacity-70'
    )}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
            <CardTitle className="text-base font-medium">{quest.title}</CardTitle>
            <CardDescription className="text-xs">{quest.description}</CardDescription>
        </div>
        <quest.icon className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex items-end justify-between">
        <div className="text-xl font-bold text-primary">{quest.points}</div>
        {renderAction()}
      </CardContent>
    </Card>
  )
}


function QuestsTab() {
  const { toast } = useToast();
  // In a real app, this state would come from the user's profile
  const [questStatuses, setQuestStatuses] = useState<Record<string, QuestStatus>>({
    'daily-login': 'completed',
    'first-post': 'incomplete',
    'send-gift': 'incomplete',
  });

  const handleClaim = (questId: string, points: string) => {
    setQuestStatuses(prev => ({ ...prev, [questId]: 'claimed' }));
    toast({
        title: "Reward Claimed!",
        description: `You've earned ${points}.`,
    });
    // In a real app, this would trigger a backend function.
  };

    return (
        <div className="space-y-8">
        {questData.map((category) => (
            <Card key={category.category} className="bg-card/50 border-border/50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-2xl">
                        <category.icon className="h-6 w-6 text-accent" />
                        {category.category}
                    </CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {category.quests.map((quest) => (
                        <QuestCard 
                            key={quest.id} 
                            quest={quest} 
                            status={questStatuses[quest.id] || 'incomplete'}
                            onClaim={() => handleClaim(quest.id, quest.points)}
                        />
                    ))}
                </CardContent>
            </Card>
        ))}

         <Card className="bg-card/50 border-border/50">
            <CardHeader>
                <CardTitle className="flex items-center gap-3 text-2xl">
                    <Star className="h-6 w-6 text-accent" />
                    Special Bonuses
                </CardTitle>
                <CardDescription>One-time rewards for special achievements.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {bonusData.map((quest) => (
                    <QuestCard 
                        key={quest.id} 
                        quest={quest}
                        status={questStatuses[quest.id] || 'incomplete'}
                        onClaim={() => handleClaim(quest.id, quest.points)}
                    />
                ))}
            </CardContent>
        </Card>
        </div>
    )
}

function InvitesTab() {
    const { user } = useUser();
    const { toast } = useToast();
    const [referredUsers, setReferredUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);

    const inviteLink = user ? `https://mnyama.app/login?ref=${user.uid}` : '';

    useEffect(() => {
        if(user) {
            setLoading(true);
            getReferredUsers(user.uid)
                .then(setReferredUsers)
                .catch(err => {
                    console.error("Failed to fetch referred users:", err);
                    toast({ title: "Error", description: "Could not load your referral data.", variant: "destructive" });
                })
                .finally(() => setLoading(false));
        }
    }, [user, toast]);
    
    const copyToClipboard = () => {
        if(!inviteLink) return;
        navigator.clipboard.writeText(inviteLink);
        toast({
            title: "Copied to clipboard!",
            description: "Your invite link has been copied.",
        });
    }

    const verifiedCount = referredUsers.filter(u => u.isVerified).length;
    const activeCount = 0; // Placeholder for humanity score logic

    return (
        <div className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-2xl"><UserPlus className="h-6 w-6 text-primary"/> Invite Friends, Earn Points</CardTitle>
                    <CardDescription>Earn +100 points for every friend who joins and verifies their account.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm font-semibold">Your unique invite link:</p>
                    <div className="flex items-center gap-2">
                        <Input readOnly value={inviteLink} />
                        <Button onClick={copyToClipboard} disabled={!inviteLink}><Clipboard className="mr-2"/> Copy</Button>
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Invited</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{referredUsers.length}</div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Verified Accounts</CardTitle>
                        <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{verifiedCount}</div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Referrals</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeCount}</div>
                        <p className="text-xs text-muted-foreground">Passed humanity score</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Your Invited Users</CardTitle>
                </CardHeader>
                 <CardContent>
                    {loading ? (
                        <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
                    ) : referredUsers.length > 0 ? (
                        <div className="space-y-2">
                            {referredUsers.map((invited, index) => {
                                const status = invited.isVerified ? 'Verified' : 'Joined';
                                return (
                                     <div key={index} className="flex items-center justify-between p-2 rounded-md bg-secondary">
                                        <p className="font-medium text-sm">{invited.displayName || invited.email}</p>
                                        <span className={cn(
                                            "text-xs font-semibold px-2 py-1 rounded-full",
                                            status === 'Verified' && 'bg-blue-500/20 text-blue-700',
                                            status === 'Joined' && 'bg-yellow-500/20 text-yellow-700',
                                        )}>
                                            {status}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                         <p className="text-center text-muted-foreground p-8">You haven't invited anyone yet.</p>
                    )}
                 </CardContent>
            </Card>

        </div>
    )
}


export default function QuestsPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8">
        <div className="mx-auto w-full max-w-5xl space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold text-primary">Airdrop Center</h1>
                <p className="text-muted-foreground text-lg">Complete tasks and invite friends to earn points for the airdrop.</p>
            </div>
             <Tabs defaultValue="quests" className="w-full">
                <TabsList className="grid w-full grid-cols-2 max-w-lg mx-auto">
                    <TabsTrigger value="quests">Airdrop Quests</TabsTrigger>
                    <TabsTrigger value="invites">Invites</TabsTrigger>
                </TabsList>
                <TabsContent value="quests" className="mt-6">
                    <QuestsTab />
                </TabsContent>
                <TabsContent value="invites" className="mt-6">
                    <InvitesTab />
                </TabsContent>
            </Tabs>
        </div>
      </main>
    </div>
  );
}
