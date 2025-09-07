
import Image from 'next/image';
import type { User } from '@/lib/types';
import type { UserProfile } from '@/lib/user-service';
import { Button } from '@/components/ui/button';
import { Gift, Rss, Sparkles } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/card';

interface ProfileHeaderProps {
  // Allow either a mock user or a real user profile
  user: User | UserProfile;
  postCount: number;
}

export default function ProfileHeader({ user, postCount }: ProfileHeaderProps) {
  const { toast } = useToast();

  // Type guard to check if it's a mock User or real UserProfile
  const isMockUser = (u: User | UserProfile): u is User => 'profilePicUrl' in u;

  const displayName = user.displayName || 'Anonymous';
  const username = user.username || 'anonymous';
  const profilePicUrl = isMockUser(user) ? user.profilePicUrl : user.photoURL || `https://placehold.co/100x100/374151/FFFFFF?text=${displayName.charAt(0)}`;
  const bio = isMockUser(user) ? "Lover of decentralized tech, creator of digital things, and a firm believer in the power of community." : user.bio;
  
  // These properties currently only exist on the mock User type
  const isPremium = isMockUser(user) ? user.isPremium : false;
  const activeMovement = isMockUser(user) ? user.activeMovement : undefined;
  const tribe = isMockUser(user) ? user.tribe : undefined;

  const handleBackendRequired = (feature: string) => {
    toast({
        title: "Backend Required",
        description: `The ${feature} feature requires backend integration.`,
        variant: "destructive",
    });
  }

  const MovementBanner = () => {
    if (!activeMovement) return null;
    const MovementIcon = activeMovement.icon;
    return (
        <Card className="absolute -top-6 left-1/2 -translate-x-1/2 w-3/4 bg-accent/20 border-accent/50 backdrop-blur-sm p-2 rounded-lg text-center shadow-lg">
            <div className="flex items-center justify-center gap-2">
                <MovementIcon className="h-5 w-5 text-accent" />
                <p className="font-semibold text-sm text-accent-foreground">{activeMovement.name}</p>
            </div>
        </Card>
    )
  }

  const TribeBadge = () => {
      if (!tribe) return null;
      const TribeIcon = tribe.icon;
      return (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-semibold bg-secondary px-2 py-1 rounded-full">
              <TribeIcon className="h-3.5 w-3.5" />
              <span>{tribe.name}</span>
          </div>
      )
  }

  return (
    <div className={cn(
        "bg-card pt-12 pb-12 rounded-b-3xl relative",
         isPremium && "bg-gradient-to-br from-primary/10 to-card"
    )}>
      <MovementBanner />
      <div className="mx-auto max-w-xl px-4">
        <div className="flex flex-col items-center gap-6 text-center">
            <div className="relative">
                <Avatar className={cn(
                    "h-32 w-32 border-4",
                    isPremium ? "border-primary shadow-neon-primary" : "border-border"
                )}>
                    <AvatarImage src={profilePicUrl} alt={displayName} />
                    <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
                </Avatar>
            </div>
            <div className="space-y-2">
                <div className="flex items-center gap-3 justify-center">
                    <h1 className={cn("text-3xl font-bold", isPremium && "text-primary")}>{displayName}</h1>
                    {isPremium && (
                        <div className="flex items-center gap-1 text-xs text-primary font-bold bg-primary/10 px-2 py-1 rounded-full">
                            <Sparkles className="h-4 w-4" />
                            <span>Premium</span>
                        </div>
                    )}
                </div>
                 <div className="flex items-center justify-center gap-2">
                    <p className="text-muted-foreground">@{username}</p>
                    {tribe && <TribeBadge />}
                </div>
            </div>
            <p className="max-w-md text-center text-foreground/80">
                {bio || "This user hasn't written a bio yet."}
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
