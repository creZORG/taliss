
import Image from 'next/image';
import { User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Gift, Rss, Sparkles } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ProfileHeaderProps {
  user: User;
  postCount: number;
}

export default function ProfileHeader({ user, postCount }: ProfileHeaderProps) {
  const { toast } = useToast();
  const isPremium = user.isPremium;

  const handleBackendRequired = (feature: string) => {
    toast({
        title: "Backend Required",
        description: `The ${feature} feature requires backend integration.`,
        variant: "destructive",
    });
  }

  return (
    <div className={cn("bg-card pt-8 pb-12 rounded-b-3xl", isPremium && "bg-gradient-to-br from-primary/10 to-card")}>
      <div className="mx-auto max-w-xl px-4">
        <div className="flex flex-col items-center gap-6 text-center">
            <div className="relative">
                <Avatar className={cn(
                    "h-32 w-32 border-4",
                    isPremium ? "border-primary shadow-neon-primary" : "border-border"
                )}>
                    <AvatarImage src={user.profilePicUrl} alt={user.displayName} data-ai-hint="profile picture" />
                    <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
                </Avatar>
            </div>
            <div className="space-y-1">
                <div className="flex items-center gap-2 justify-center">
                    <h1 className={cn("text-3xl font-bold", isPremium && "text-primary")}>{user.displayName}</h1>
                    {isPremium && (
                        <div className="flex items-center gap-1 text-xs text-primary font-bold bg-primary/10 px-2 py-1 rounded-full">
                            <Sparkles className="h-4 w-4" />
                            <span>Premium</span>
                        </div>
                    )}
                </div>
                <p className="text-muted-foreground">@{user.username}</p>
            </div>
            <p className="max-w-md text-center text-foreground/80">
                Lover of decentralized tech, creator of digital things, and a firm believer in the power of community.
            </p>
            <div className="flex gap-4">
                <Button onClick={() => handleBackendRequired('Follow')}>
                    <Rss className="mr-2" /> Follow
                </Button>
                <Button variant="outline" onClick={() => handleBackendRequired('Gifting')}>
                    <Gift className="mr-2" /> Gift
                </Button>
            </div>
            <div className="flex justify-around rounded-lg bg-secondary/50 p-4 w-full max-w-sm">
                <div className="text-center">
                    <p className="text-2xl font-bold">12.3k</p>
                    <p className="text-sm text-muted-foreground">Followers</p>
                </div>
                <div className="text-center">
                    <p className="text-2xl font-bold">{postCount}</p>
                    <p className="text-sm text-muted-foreground">Posts</p>
                </div>
                <div className="text-center">
                    <p className="text-2xl font-bold">45.1k</p>
                    <p className="text-sm text-muted-foreground">Gifts Received</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
