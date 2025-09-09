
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
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useUser } from '@/hooks/use-user';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { UserProfile, getFollowers, getFollowing, getUserProfileOnce } from '@/lib/user-service';
import { Loader2, Plus, Users, Search } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Checkbox } from '../ui/checkbox';
import { createGroupConversation } from '@/lib/chat-service';
import { useRouter } from 'next/navigation';

interface CreateClanDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export default function CreateClanDialog({ isOpen, onOpenChange }: CreateClanDialogProps) {
  const { user, profile } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [groupAvatar, setGroupAvatar] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  const handleSelectFriend = (uid: string) => {
    setSelectedFriends(prev => 
      prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]
    );
  };

  const handleCreateClan = async () => {
    if (!user || !profile) return;
    if (!groupName) {
        toast({ title: "Error", description: "Clan name is required.", variant: 'destructive' });
        return;
    }
    if (selectedFriends.length === 0) {
        toast({ title: "Error", description: "You must add at least one member.", variant: 'destructive' });
        return;
    }
    
    setIsSubmitting(true);
    try {
        const conversationId = await createGroupConversation(profile, selectedFriends, groupName, groupAvatar);
        toast({ title: "Success", description: "Your clan has been created!" });
        onOpenChange(false);
        router.push(`/messages?c=${conversationId}`);
    } catch (error: any) {
        console.error("Failed to create clan:", error);
        toast({ title: "Error", description: error.message || "Failed to create clan.", variant: 'destructive' });
    } finally {
        setIsSubmitting(false);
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
          <DialogTitle>Create a New Clan</DialogTitle>
          <DialogDescription>
            Start a group chat with your friends.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="clan-name">Clan Name</Label>
            <Input id="clan-name" value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="The Cool Kids" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="clan-avatar">Clan Avatar URL (Optional)</Label>
            <Input id="clan-avatar" value={groupAvatar} onChange={(e) => setGroupAvatar(e.target.value)} placeholder="https://example.com/image.png" />
          </div>
          <div className="grid gap-2">
             <Label>Add Members</Label>
             <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search friends..." className="pl-8" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
             <div className="max-h-60 overflow-y-auto space-y-2 p-1 border rounded-md">
                 {loadingFriends ? (
                     <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
                 ) : filteredFriends.length > 0 ? (
                    filteredFriends.map(friend => (
                        <div key={friend.uid} className="flex items-center gap-3 p-2 rounded-md hover:bg-secondary">
                            <Avatar>
                                <AvatarImage src={friend.photoURL} />
                                <AvatarFallback>{friend.displayName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <p className="font-semibold">{friend.displayName}</p>
                                <p className="text-xs text-muted-foreground">@{friend.username}</p>
                            </div>
                            <Checkbox 
                                checked={selectedFriends.includes(friend.uid)}
                                onCheckedChange={() => handleSelectFriend(friend.uid)}
                            />
                        </div>
                    ))
                 ) : (
                     <p className="text-center text-sm text-muted-foreground p-4">No friends found.</p>
                 )}
             </div>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" disabled={isSubmitting} onClick={handleCreateClan}>
            {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : <Plus className="mr-2" />}
            Create Clan ({selectedFriends.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
