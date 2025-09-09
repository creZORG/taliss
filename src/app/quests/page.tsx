
"use client";

import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Award, CheckCircle, Gift, Heart, Megaphone, Milestone, Puzzle, ShieldCheck, Star, UserPlus, Zap } from 'lucide-react';

type Quest = {
  title: string;
  description: string;
  points: string;
  icon: React.ElementType;
  action?: () => void;
}

type QuestCategory = {
  category: string;
  icon: React.ElementType;
  description: string;
  quests: Quest[];
}

export default function QuestsPage() {
  const { toast } = useToast();

  const handleAction = (feature: string) => {
    toast({
        title: "Backend Required",
        description: `The '${feature}' feature is not yet active.`,
        variant: "destructive",
    });
  }

  const questData: QuestCategory[] = [
    {
        category: 'Daily Tasks',
        icon: Zap,
        description: 'Complete these tasks every day to keep earning.',
        quests: [
            { title: 'Daily Login', description: 'Log in to your account.', points: '+20 pts', icon: CheckCircle, action: () => handleAction('Daily Login') },
            { title: 'First Post of the Day', description: 'Share your thoughts or creations.', points: '+25 pts', icon: Megaphone, action: () => handleAction('Post') },
        ]
    },
    {
        category: 'Gifting & Social',
        icon: Gift,
        description: 'Engage with the community by gifting.',
        quests: [
            { title: 'Send a Gift', description: 'Send a gift to a creator you admire.', points: '+10 pts / gift', icon: Gift, action: () => handleAction('Gifting') },
            { title: 'Receive a Gift', description: 'Get rewarded when others value your content.', points: '+15 pts / gift', icon: Award },
            { title: 'Like a Post', description: 'Show appreciation for content.', points: '+2 pts', icon: Heart, action: () => handleAction('Liking') },
            { title: 'Comment on a Post', description: 'Join the conversation.', points: '+5 pts', icon: Megaphone, action: () => handleAction('Commenting') },
        ]
    },
    {
        category: 'Growth',
        icon: UserPlus,
        description: 'Help the GiftChain community grow.',
        quests: [
            { title: 'Invite a Friend', description: 'Invite a friend who signs up and verifies.', points: '+100 pts', icon: UserPlus, action: () => handleAction('Invites') },
        ]
    },
    {
        category: 'Partner Quests',
        icon: Puzzle,
        description: 'Complete tasks from our partners.',
        quests: [
            { title: 'Follow a Sponsor', description: 'Follow a sponsored account on our platform.', points: '+50 pts', icon: Star, action: () => handleAction('Sponsors') },
            { title: 'Visit Partner Site', description: 'Check out one of our partner\'s websites.', points: '+75 pts', icon: CheckCircle, action: () => handleAction('Sponsors') },
        ]
    },
  ];

  const bonusData: Quest[] = [
      { title: 'Early Adopter', description: 'Be one of the first 1,000 users to join.', points: '+500 pts', icon: Award },
      { title: 'Gifting Milestone', description: 'Send your 10th gift.', points: '+50 pts', icon: Milestone },
      { title: 'Creator Milestone', description: 'Publish your 100th post.', points: '+50 pts', icon: Milestone },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8">
        <div className="mx-auto w-full max-w-5xl space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold text-primary">Airdrop Quests</h1>
                <p className="text-muted-foreground text-lg">Complete tasks to earn points and secure your share of the token airdrop.</p>
            </div>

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
                            <QuestCard key={quest.title} quest={quest} />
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
                        <QuestCard key={quest.title} quest={quest} />
                    ))}
                </CardContent>
            </Card>

            <Card className="border-primary/20 bg-primary/5">
                 <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-xl text-primary">
                        <ShieldCheck className="h-6 w-6" />
                        Fairness & Abuse Prevention
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-primary/80">
                   <p>To ensure a fair distribution, we have implemented several measures:</p>
                   <ul className="list-disc pl-5 space-y-2">
                       <li><span className="font-semibold">Daily Point Cap:</span> There is a hard cap of 500 points per user per day to reward consistent engagement over farming.</li>
                       <li><span className="font-semibold">Humanity Score:</span> A higher Humanity Score provides a multiplier on earned points, rewarding trusted users.</li>
                       <li><span className="font-semibold">Irregular Activity Checks:</span> We monitor for bot-like behavior, such as gifting loops or spammy interactions. Accounts engaging in such activity may see their points reduced or be flagged.</li>
                       <li><span className="font-semibold">Invite Caps:</span> Referral points are capped at 5 successful invites per day.</li>
                   </ul>
                </CardContent>
            </Card>

        </div>
      </main>
    </div>
  );
}

function QuestCard({ quest }: { quest: Quest }) {
  return (
    <Card className="bg-card hover:border-accent transition-colors">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
            <CardTitle className="text-base font-medium">{quest.title}</CardTitle>
            <CardDescription className="text-xs">{quest.description}</CardDescription>
        </div>
        <quest.icon className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex items-end justify-between">
        <div className="text-xl font-bold text-primary">{quest.points}</div>
        {quest.action && (
            <Button size="sm" variant="outline" onClick={quest.action}>
                Go
            </Button>
        )}
      </CardContent>
    </Card>
  )
}
