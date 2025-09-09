

import type { ChatConversation } from '@/lib/types';
import ChatItem from './ChatItem';
import { Skeleton } from '../ui/skeleton';
import { useUser } from '@/hooks/use-user';
import CreateClanDialog from './CreateClanDialog';
import { Button } from '../ui/button';
import { useState } from 'react';
import { PlusCircle } from 'lucide-react';

interface ChatSidebarProps {
  conversations: ChatConversation[];
  selectedConversationId: string | null;
  onSelectConversation: (conversation: ChatConversation) => void;
  isLoading: boolean;
}

export default function ChatSidebar({ 
    conversations, 
    selectedConversationId,
    onSelectConversation,
    isLoading
}: ChatSidebarProps) {
  const { user } = useUser();
  const [isCreateClanOpen, setIsCreateClanOpen] = useState(false);

  if (isLoading) {
    return (
        <div className="p-2 space-y-2">
            <Skeleton className="h-10 w-full" />
            {[...Array(5)].map((_, i) => (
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

  
  return (
    <>
        <div className="p-2 border-b">
            <Button className="w-full" variant="outline" onClick={() => setIsCreateClanOpen(true)}>
                <PlusCircle className="mr-2" />
                New Clan
            </Button>
        </div>
        <nav className="flex flex-col gap-1 p-2 overflow-y-auto h-full">
            {conversations.length === 0 ? (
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
            )}
        </nav>
        <CreateClanDialog isOpen={isCreateClanOpen} onOpenChange={setIsCreateClanOpen} />
    </>
  );
}
