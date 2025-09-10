

'use client';

import Image from 'next/image';
import type { UserProfile } from '@/lib/user-service';
import { Button } from '@/components/ui/button';
import { Gift, Rss, Sparkles, UserPlus, UserCheck, HeartHandshake, Eye, MessageSquare, Ban, Crown, CheckCircle, MapPin, Link as LinkIcon, Cake } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/card';
import { Gem, Leaf, Rocket } from 'lucide-react';
import { useUser } from '@/hooks/use-user';
import { handleFollowUser, handleUnfollowUser } from '@/app/actions';
import { useActionState, useEffect, useState, useTransition } from 'react';
import SocialsDialog from './SocialsDialog';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createOrGetDirectConversation } from '@/lib/chat-service';
import { format } from 'date-fns';


interface ProfileHeaderProps {
  user: UserProfile;
  postCount: number;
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
            <Button type="submit" disabled={isPending} variant={isFollowing ? 'secondary' : 'default'}>
                {isFollowing ? <UserCheck className="mr-2" /> : <UserPlus className="mr-2" />}
                {isPending ? '...' : buttonText}
            </Button>
        </form>
    );
}

export default function ProfileHeader({ user, postCount }: ProfileHeaderProps) {
  const { toast } = useToast();
  const router = useRouter();
  const { user: loggedInUser, profile: loggedInUserProfile } = useUser();
  const isOwnProfile = loggedInUser?.uid === user.uid;

  const [isSocialsDialogOpen, setIsSocialsDialogOpen] = useState(false);
  const [socialsTab, setSocialsTab] = useState<'followers' | 'following'>('followers');

  const displayName = user.displayName || 'Anonymous';
  const username = user.username || 'anonymous';
  const profilePicUrl = user.photoURL || `https://placehold.co/100x100/374151/FFFFFF?text=${displayName.charAt(0)}`;
  const bio = user.bio || "This user hasn't written a bio yet.";
  
  const isPremium = user.isPremium;
  const activeMovement = user.activeMovement;
  const tribeInfo = user.tribe;

  const isTribeLeader = tribeInfo && tribeInfo.roles && tribeInfo.roles[user.uid] === 'leader';
  
  // Determine follow state
  const isFollowing = loggedInUserProfile?.following?.includes(user.uid) ?? false;
  // Determine friend state (mutual follow)
  const isFriend = isFollowing && (loggedInUserProfile?.followers?.includes(user.uid) ?? false);
  
  const canMessage = user.messagePrivacy === 'anyone' || (user.messagePrivacy === 'friends' && isFriend);
  
  const handleMessage = async () => {
    if (!loggedInUserProfile) {
        toast({ title: "Please log in to send a message.", variant: "destructive" });
        return;
    }
    if (!canMessage) {
        toast({
            title: "Cannot Send Message",
            description: `This user only accepts messages from friends.`,
            variant: "destructive",
        });
        return;
    }

    try {
        const conversationId = await createOrGetDirectConversation(loggedInUserProfile, user);
        router.push(`/messages?c=${conversationId}`);
    } catch (error) {
        console.error("Failed to start conversation: ", error);
        toast({ title: "Could not start conversation.", variant: "destructive" });
    }
  }

  const handleGift = () => {
     if (!loggedInUser) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to send a gift.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Feature coming soon!",
      description: "Gifting directly from a user's profile will be available shortly.",
    });
  }
  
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

  const openSocialsDialog = (tab: 'followers' | 'following') => {
      setSocialsTab(tab);
      setIsSocialsDialogOpen(true);
  }

  return (
    <>
    <div className={cn(
        "relative pb-8",
         isPremium && "bg-gradient-to-br from-primary/10 to-card"
    )}>
        <div className="h-32 md:h-48 bg-secondary/50 relative">
            {user.backgroundUrl && (
                <Image
                    src={user.backgroundUrl}
                    alt={`${displayName}'s background`}
                    fill
                    className="object-cover"
                />
            )}
        </div>
        <div className="mx-auto max-w-4xl px-4 space-y-4">
            <div className="flex justify-between items-end -mt-16">
                <Avatar className={cn(
                    "h-28 w-28 md:h-36 md:w-36 border-4 border-background",
                    isPremium || isTribeLeader ? "shadow-neon-primary" : ""
                )}>
                    <AvatarImage src={profilePicUrl} alt={displayName} />
                    <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex items-center gap-2 pb-2">
                     {!isOwnProfile && loggedInUser && (
                        isFriend ? (
                            <Button variant="secondary" disabled>
                                <HeartHandshake className="mr-2"/> Friends
                            </Button>
                        ) : (
                            <FollowButton isFollowing={isFollowing} isPrivate={user.isPrivate || false} targetUserId={user.uid} followerId={loggedInUser.uid} />
                        )
                    )}
                     {isOwnProfile && (
                         <Button variant="outline" asChild>
                            <Link href="/profile?tab=settings">Edit Profile</Link>
                         </Button>
                     )}
                     {!isOwnProfile && <Button variant="outline" onClick={handleMessage}><MessageSquare /></Button>}
                </div>
            </div>

            <div className="space-y-2">
                 <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold">{user.countryCode} {displayName}</h1>
                    {user.isVerified && <CheckCircle className="h-5 w-5 text-blue-500" />}
                    {isTribeLeader && <Crown className="h-5 w-5 text-amber-500" />}
                 </div>
                  <p className="text-sm text-muted-foreground">@{username}</p>
                 <p className="text-sm text-foreground/90 max-w-lg">{bio}</p>
                 <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {user.location && <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4"/> {user.location}</div>}
                    {user.website && <a href={user.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-primary"><LinkIcon className="h-4 w-4"/> {new URL(user.website).hostname}</a>}
                    {user.dob && <div className="flex items-center gap-1.5"><Cake className="h-4 w-4"/> Born on {format(user.dob, 'MMMM d')}</div>}
                 </div>
            </div>

             <div className="flex justify-start gap-6 text-sm">
                <button onClick={() => openSocialsDialog('followers')} className="hover:underline">
                    <span className="font-bold text-foreground">{user.followerCount || 0}</span> <span className="text-muted-foreground">Followers</span>
                </button>
                 <button onClick={() => openSocialsDialog('following')} className="hover:underline">
                    <span className="font-bold text-foreground">{user.followingCount || 0}</span> <span className="text-muted-foreground">Following</span>
                </button>
             </div>
        </div>
    </div>
    <SocialsDialog 
        isOpen={isSocialsDialogOpen}
        onOpenChange={setIsSocialsDialogOpen}
        user={user}
        initialTab={socialsTab}
    />
    </>
  );
}

      