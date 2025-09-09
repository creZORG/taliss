
import type { ChatConversation, UserProfile } from '@/lib/types';
import ChatItem from './ChatItem';
import { Skeleton } from '../ui/skeleton';
import { useUser } from '@/hooks/use-user';
import { Button } from '../ui/button';
import { useState } from 'react';
import { Input } from '../ui/input';
import { PlusCircle, MessageSquarePlus, Search, Users, Dices, MessageSquare } from 'lucide-react';
import CreateDMDialog from './CreateDMDialog';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CreateClanDialog from './CreateClanDialog';

interface ChatSidebarProps {
  conversations: ChatConversation[];
  dmConversations: ChatConversation[];
  clanConversations: ChatConversation[];
  friends: UserProfile[];
  selectedConversationId: string | null;
  onSelectConversation: (conversation: ChatConversation) => void;
  isLoading: boolean;
  view: 'chats' | 'friends' | 'clans';
  onSetView: (view: 'chats' | 'friends' | 'clans') => void;
  onNewChat: () => void;
}

export default function ChatSidebar({ 
    conversations,
    dmConversations,
    clanConversations,
    friends, 
    selectedConversationId,
    onSelectConversation,
    isLoading,
    view,
    onSetView,
    onNewChat
}: ChatSidebarProps) {
  const { user } = useUser();
  const router = useRouter();
  const [isCreateClanOpen, setIsCreateClanOpen] = useState(false);


  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="p-2 space-y-2">
                {[...Array(8)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-3">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    if (view === 'chats') {
        return conversations.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground h-full flex items-center justify-center">
                No conversations here yet.
            </div>
        ) : (
            conversations.map((conv) => (
                <ChatItem
                key={conv.id}
                conversation={conv}
                isSelected={conv.id === selectedConversationId}
                onSelect={() => onSelectConversation(conv)}
                currentUserId={user!.uid}
                />
            ))
        )
    }

    if (view === 'friends') {
        return friends.length === 0 ? (
             <div className="p-4 text-center text-sm text-muted-foreground h-full flex items-center justify-center">
                No friends found. You can chat with users you mutually follow.
            </div>
        ) : (
             friends.map((friend) => (
                 <ChatItem
                    key={friend.uid}
                    friend={friend}
                    isSelected={false}
                    onSelect={() => onSelectConversation({ id: friend.uid, type: 'dm', participants: [], participantUids: [], unreadCount: {}, updatedAt: new Date() as any })}
                    currentUserId={user!.uid}
                 />
             ))
        )
    }
    
     if (view === 'clans') {
        return (
            <>
                <div className="p-2">
                    <Button variant="outline" className="w-full" onClick={() => setIsCreateClanOpen(true)}>
                        <PlusCircle className="mr-2"/>
                        Create Clan
                    </Button>
                </div>
                {clanConversations.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground h-full flex items-center justify-center">
                        You are not a member of any clans yet.
                    </div>
                ) : (
                    clanConversations.map((clan) => (
                        <ChatItem
                            key={clan.id}
                            conversation={clan}
                            isSelected={clan.id === selectedConversationId}
                            onSelect={() => onSelectConversation(clan)}
                            currentUserId={user!.uid}
                        />
                    ))
                )}
            </>
        )
    }
  }
  
  return (
    <>
       <div className="p-4 border-b">
            <h2 className="text-xl font-bold">Mnyama Chat</h2>
            <div className="relative mt-4">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search chats..." className="pl-8" />
            </div>
       </div>

       <div className="p-4 border-b">
            <p className="text-sm font-semibold text-muted-foreground mb-2">Previous Chats</p>
             <nav className="flex flex-col gap-1 overflow-y-auto">
                {renderContent()}
            </nav>
       </div>

       <div className="p-4 space-y-2 mt-auto border-t">
            <Button variant="ghost" className="w-full justify-start" onClick={() => onSetView('friends')}>
                <Users className="mr-2" /> Friends
            </Button>
             <Button variant="ghost" className="w-full justify-start" asChild>
                <Link href="/explore">
                    <Dices className="mr-2" /> Random Chats
                </Link>
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => onSetView('clans')}>
                <Users className="mr-2" /> Clans
            </Button>
            <Button className="w-full" onClick={onNewChat}>
                <MessageSquarePlus className="mr-2" /> New Chat
            </Button>
       </div>
       <CreateClanDialog isOpen={isCreateClanOpen} onOpenChange={setIsCreateClanOpen} />
    </>
  );
}
