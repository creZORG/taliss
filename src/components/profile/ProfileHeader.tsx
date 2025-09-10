

'use client';

import Image from 'next/image';
import type { UserProfile } from '@/lib/user-service';
import { Button } from '@/components/ui/button';
import { Gift, Rss, Sparkles, UserPlus, UserCheck, HeartHandshake, Eye, MessageSquare, Ban, Crown, CheckCircle } from 'lucide-react';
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

  return (
    <>
    <div className={cn(
        "relative",
         isPremium && "bg-gradient-to-br from-primary/10 to-card"
    )}>
        <div className="h-48 bg-secondary/50 relative">
            {user.backgroundUrl && (
                <Image
                    src={user.backgroundUrl}
                    alt={`${displayName}'s background`}
                    fill
                    className="object-cover"
                />
            )}
        </div>
      <div className="mx-auto max-w-xl px-4">
        <div className="flex flex-col items-center gap-6 text-center -mt-20">
            <div className="relative">
                <Avatar className={cn(
                    "h-32 w-32 border-4 border-background",
                    isPremium || isTribeLeader ? "shadow-neon-primary" : ""
                )}>
                    <AvatarImage src={profilePicUrl} alt={displayName} />
                    <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                 {isTribeLeader && (
                    <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground p-1.5 rounded-full border-4 border-background">
                       <Crown className="h-5 w-5" />
                    </div>
                )}
                 {user.isVerified && !isTribeLeader && (
                    <div className="absolute -bottom-2 -right-2 bg-blue-500 text-white p-1.5 rounded-full border-4 border-background">
                        <CheckCircle className="h-5 w-5" />
                    </div>
                 )}
            </div>
            <div className="space-y-2">
                <div className="flex items-center gap-3 justify-center">
                    <h1 className={cn("text-3xl font-bold", isPremium && "text-primary")}>{displayName}</h1>
                    {isPremium && !isTribeLeader && !user.isVerified && (
                        <div className="flex items-center gap-1 text-xs text-primary font-bold bg-primary/10 px-2 py-1 rounded-full">
                            <Sparkles className="h-4 w-4" />
                            <span>Premium</span>
                        </div>
                    )}
                </div>
                 <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    {!user.isVerified && <span>@{username}</span>}
                      {isTribeLeader && tribeInfo && (
                        <>
                            {!user.isVerified && <span>&bull;</span>}
                            <span className="font-semibold text-primary">Chief of {tribeInfo.name}</span>
                        </>
                    )}
                </div>
            </div>

            {!isOwnProfile && isPremium && (
                 <Card className="border-primary/30 bg-primary/10 p-3 text-center text-xs w-full max-w-sm">
                    <div className="flex items-center justify-center gap-2 text-primary">
                        <Eye className="h-4 w-4"/>
                        <p><span className="font-bold">{displayName}</span> will see you viewed their profile because they have Premium.</p>
                    </div>
                </Card>
            )}

            <p className="max-w-md text-center text-foreground/80">
                {bio || "This user hasn't written a bio yet."}
            </p>
            <div className="flex gap-4">
                {!isOwnProfile && loggedInUser && (
                  isFriend ? (
                       <Button variant="secondary" disabled>
                          <HeartHandshake className="mr-2"/> Friends
                       </Button>
                   ) : (
                       <FollowButton isFollowing={isFollowing} isPrivate={user.isPrivate || false} targetUserId={user.uid} followerId={loggedInUser.uid} />
                   )
                )}
                 {!isOwnProfile && (
                     <>
                        <Button variant="outline" onClick={handleMessage}>
                            <MessageSquare className="mr-2" /> Message
                        </Button>
                        <Button variant="outline" onClick={handleGift}>
                            <Gift className="mr-2" /> Gift
                        </Button>
                         <Button variant="outline" onClick={handleBlock}>
                            <Ban className="mr-2" /> Block
                        </Button>
                     </>
                 )}
            </div>
            <div className="flex justify-around rounded-lg bg-secondary/50 p-4 w-full max-w-sm">
                <button onClick={() => openSocialsDialog('followers')} className="text-center hover:bg-black/10 p-2 rounded-md">
                    <p className="text-2xl font-bold">{user.followerCount || 0}</p>
                    <p className="text-sm text-muted-foreground">Followers</p>
                </button>
                <button onClick={() => openSocialsDialog('following')} className="text-center hover:bg-black/10 p-2 rounded-md">
                    <p className="text-2xl font-bold">{user.followingCount || 0}</p>
                    <p className="text-sm text-muted-foreground">Following</p>
                </button>
                <div className="text-center">
                    <p className="text-2xl font-bold">45.1k</p>
                    <p className="text-sm text-muted-foreground">Gifts Received</p>
                </div>
            </div>

            {isOwnProfile && !isPremium && (
                 <Card className="w-full max-w-sm border-dashed border-primary">
                     <CardContent className="p-4 flex items-center justify-between">
                         <p className="text-sm font-medium">Unlock exclusive features!</p>
                         <Button asChild size="sm">
                             <Link href="/premium">
                                 <Sparkles className="mr-2 h-4 w-4"/>
                                 Go Premium
                             </Link>
                         </Button>
                     </CardContent>
                 </Card>
            )}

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
