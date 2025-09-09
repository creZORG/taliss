
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { UserProfile } from '@/lib/user-service';
import { Gift, Rss, Sparkles, UserPlus, UserCheck, HeartHandshake, Eye, MessageSquare, Ban, Crown, CheckCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import { handleFollowUser, handleUnfollowUser } from '@/app/actions';
import { useActionState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createOrGetDirectConversation } from '@/lib/chat-service';


interface ProfilePreviewDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  user: UserProfile;
}

function FollowButton({ isFollowing, isPrivate, targetUserId, followerId }: { isFollowing: boolean, isPrivate: boolean, targetUserId: string, followerId: string }) {
    const [isPending, startTransition] = useTransition();
    const actionToCall = isFollowing ? handleUnfollowUser : handleFollowUser;
    
    const [state, formAction] = useActionState(actionToCall, { error: null });

    let buttonText = 'Follow';
    if (isFollowing) {
        buttonText = 'Following';
    } else if (isPrivate) {
        buttonText = 'Request';
    }

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => {
            formAction(formData);
        });
    }

    return (
        <form onSubmit={handleSubmit}>
            <input type="hidden" name="targetUserId" value={targetUserId} />
            <input type="hidden" name="followerId" value={followerId} />
            <Button type="submit" disabled={isPending} variant={isFollowing ? 'secondary' : 'default'} className="flex-1">
                {isFollowing ? <UserCheck className="mr-2" /> : <UserPlus className="mr-2" />}
                {isPending ? '...' : buttonText}
            </Button>
        </form>
    );
}

export default function ProfilePreviewDialog({ isOpen, onOpenChange, user }: ProfilePreviewDialogProps) {
  const { toast } = useToast();
  const router = useRouter();
  const { user: loggedInUser, profile: loggedInUserProfile } = useUser();
  const isOwnProfile = loggedInUser?.uid === user.uid;

  const displayName = user.displayName || 'Anonymous';
  const username = user.username || 'anonymous';
  const profilePicUrl = user.photoURL || `https://placehold.co/100x100/374151/FFFFFF?text=${displayName.charAt(0)}`;
  const bio = user.bio || "This user hasn't written a bio yet.";
  
  const isPremium = user.isPremium;
  const tribeInfo = user.tribe;
  const isTribeLeader = tribeInfo && tribeInfo.roles && tribeInfo.roles[user.uid] === 'leader';
  
  const isFollowing = loggedInUserProfile?.following?.includes(user.uid) ?? false;

  const handleBlock = () => {
    if (!loggedInUser) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to block a user.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Backend Required",
      description: `The Block feature requires backend integration.`,
      variant: "destructive",
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0">
        <div className="relative h-24 bg-secondary">
          {user.backgroundUrl && (
            <Image
              src={user.backgroundUrl}
              alt={`${displayName}'s background`}
              fill
              className="object-cover"
            />
          )}
        </div>
        <div className="p-6 pt-0">
          <div className="flex items-end gap-4 -mt-12">
            <Avatar className={cn(
              "h-24 w-24 border-4 border-background",
              isPremium || isTribeLeader ? "border-primary" : "border-border"
            )}>
              <AvatarImage src={profilePicUrl} alt={displayName} />
              <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="pb-2">
                <DialogTitle className="text-2xl font-bold">{displayName}</DialogTitle>
                <DialogDescription>@{username}</DialogDescription>
            </div>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">{bio}</p>

          <div className="mt-4 flex justify-around rounded-lg bg-secondary/50 p-2 text-center text-sm">
            <div>
              <p className="font-bold">{user.followerCount || 0}</p>
              <p className="text-xs text-muted-foreground">Followers</p>
            </div>
            <div>
              <p className="font-bold">{user.followingCount || 0}</p>
              <p className="text-xs text-muted-foreground">Following</p>
            </div>
            <div>
              <p className="font-bold">45.1k</p>
              <p className="text-xs text-muted-foreground">Gifts</p>
            </div>
          </div>
        </div>
        
        <DialogFooter className="p-4 pt-0 sm:justify-between flex-row gap-2">
            {!isOwnProfile && loggedInUser && (
                <div className="flex flex-1 gap-2">
                    <FollowButton isFollowing={isFollowing} isPrivate={user.isPrivate || false} targetUserId={user.uid} followerId={loggedInUser.uid} />
                    <Button variant="outline" onClick={handleBlock}>
                        <Ban />
                    </Button>
                </div>
            )}
            <Button asChild className={cn(isOwnProfile && "w-full")}>
                <Link href={`/profile/${username}`}>View Full Profile</Link>
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
