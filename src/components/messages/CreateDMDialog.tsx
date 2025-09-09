
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useUser } from '@/hooks/use-user';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { UserProfile, getFollowers, getFollowing, getUserProfileOnce } from '@/lib/user-service';
import { Loader2, Search } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { createOrGetDirectConversation } from '@/lib/chat-service';
import { useRouter } from 'next/navigation';
import { Input } from '../ui/input';

interface CreateDMDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export default function CreateDMDialog({ isOpen, onOpenChange }: CreateDMDialogProps) {
  const { user, profile } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!user) return;
    const fetchFriends = async () => {
      setLoadingFriends(true);
      try {
        const following = await getFollowing(user.uid);
        const followers = await getFollowers(user.uid);
        const friendUids = following.filter(uid => followers.includes(uid));
        const friendProfiles = await Promise.all(friendUids.map(uid => getUserProfileOnce(uid)));
        setFriends(friendProfiles.filter((p): p is UserProfile => p !== null));
      } catch (error) {
        console.error("Error fetching friends:", error);
        toast({ title: "Error", description: "Could not load your friends list.", variant: 'destructive' });
      } finally {
        setLoadingFriends(false);
      }
    };
    if (isOpen) {
        fetchFriends();
    }
  }, [user, toast, isOpen]);

  const handleSelectFriend = async (friend: UserProfile) => {
    if (!profile) return;
    try {
        const convoId = await createOrGetDirectConversation(profile, friend);
        router.push(`/messages?c=${convoId}`);
        onOpenChange(false);
    } catch(error) {
        console.error("Failed to start conversation:", error);
        toast({ title: "Error", description: "Could not start a conversation.", variant: 'destructive' });
    }
  };

  const filteredFriends = friends.filter(friend => 
      friend.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      friend.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New Message</DialogTitle>
          <DialogDescription>
            Select a friend to start a conversation with.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
             <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search friends..." className="pl-8" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
             <div className="max-h-80 min-h-40 overflow-y-auto space-y-1 p-1 border rounded-md">
                 {loadingFriends ? (
                     <div className="flex justify-center items-center h-full"><Loader2 className="animate-spin" /></div>
                 ) : filteredFriends.length > 0 ? (
                    filteredFriends.map(friend => (
                        <button key={friend.uid} onClick={() => handleSelectFriend(friend)} className="flex items-center gap-3 p-2 rounded-md hover:bg-secondary w-full text-left">
                            <Avatar>
                                <AvatarImage src={friend.photoURL} />
                                <AvatarFallback>{friend.displayName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <p className="font-semibold">{friend.displayName}</p>
                                <p className="text-xs text-muted-foreground">@{friend.username}</p>
                            </div>
                        </button>
                    ))
                 ) : (
                     <p className="text-center text-sm text-muted-foreground p-4">No friends found. You can message people you mutually follow.</p>
                 )}
             </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
