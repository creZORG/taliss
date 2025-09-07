

import type { ChatConversation } from '@/lib/types';
import ChatItem from './ChatItem';
import { Skeleton } from '../ui/skeleton';
import { useUser } from '@/hooks/use-user';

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

  if (isLoading) {
    return (
        <div className="flex flex-col gap-1 p-2">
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

  if (conversations.length === 0) {
    return (
        <div className="p-4 text-center text-sm text-muted-foreground h-full flex items-center justify-center">
            No conversations here yet.
        </div>
    )
  }
  
  return (
    <nav className="flex flex-col gap-1 p-2 overflow-y-auto h-full">
      {conversations.map((conv) => (
        <ChatItem
          key={conv.id}
          conversation={conv}
          isSelected={conv.id === selectedConversationId}
          onSelect={() => onSelectConversation(conv)}
          currentUserId={user!.uid}
        />
      ))}
    </nav>
  );
}
