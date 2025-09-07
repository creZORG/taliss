
"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserProfile, getUserProfilesByIds } from '@/lib/user-service';
import { useEffect, useState } from 'react';
import { useUser } from '@/hooks/use-user';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { HeartHandshake, Loader2, UserPlus, UserCheck } from 'lucide-react';
import Link from 'next/link';

interface SocialsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  user: UserProfile;
  initialTab?: 'followers' | 'following';
}

export default function SocialsDialog({ isOpen, onOpenChange, user, initialTab = 'followers' }: SocialsDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{user.displayName}'s Socials</DialogTitle>
          <DialogDescription>
            See who follows them and who they follow.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue={initialTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="followers">Followers ({user.followerCount || 0})</TabsTrigger>
                <TabsTrigger value="following">Following ({user.followingCount || 0})</TabsTrigger>
            </TabsList>
            <TabsContent value="followers">
                <UserList uids={user.followers || []} />
            </TabsContent>
            <TabsContent value="following">
                <UserList uids={user.following || []} />
            </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function UserList({ uids }: { uids: string[] }) {
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const { profile: loggedInUserProfile } = useUser();

    useEffect(() => {
        const fetchProfiles = async () => {
            if (uids.length === 0) {
                setProfiles([]);
                setLoading(false);
                return;
            }
            setLoading(true);
            const fetchedProfiles = await getUserProfilesByIds(uids);
            setProfiles(fetchedProfiles);
            setLoading(false);
        }
        fetchProfiles();
    }, [uids]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-48">
                <Loader2 className="animate-spin" />
            </div>
        )
    }

    if (profiles.length === 0) {
        return <p className="text-center text-muted-foreground py-8">Nothing to see here.</p>
    }

    return (
        <div className="space-y-4 max-h-80 overflow-y-auto p-1 mt-4">
            {profiles.map(p => (
                <div key={p.uid} className="flex items-center justify-between">
                    <Link href={`/profile/${p.username}`} className="flex items-center gap-3 group/socialitem">
                         <Avatar className="h-10 w-10">
                            <AvatarImage src={p.photoURL} alt={p.displayName} />
                            <AvatarFallback>{p.displayName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold group-hover/socialitem:underline">{p.displayName}</p>
                            <p className="text-sm text-muted-foreground">@{p.username}</p>
                        </div>
                    </Link>
                    
                    {loggedInUserProfile?.following?.includes(p.uid) && loggedInUserProfile?.followers?.includes(p.uid) && (
                        <div className="flex items-center gap-1 text-xs text-primary font-bold bg-primary/10 px-2 py-1 rounded-full">
                            <HeartHandshake className="h-3 w-3" />
                            <span>Friend</span>
                        </div>
                    )}
                </div>
            ))}
        </div>
    )
}
