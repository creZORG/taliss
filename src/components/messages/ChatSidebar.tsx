
import type { ChatConversation } from '@/lib/types';
import ChatItem from './ChatItem';

interface ChatSidebarProps {
  conversations: ChatConversation[];
  selectedConversationId: string | null;
  onSelectConversation: (conversation: ChatConversation) => void;
}

export default function ChatSidebar({ 
    conversations, 
    selectedConversationId,
    onSelectConversation 
}: ChatSidebarProps) {

  if (conversations.length === 0) {
    return (
        <div className="p-4 text-center text-sm text-muted-foreground">
            No conversations here yet.
        </div>
    )
  }
  
  return (
    <nav className="flex flex-col gap-1 p-2">
      {conversations.map((conv) => (
        <ChatItem
          key={conv.id}
          conversation={conv}
          isSelected={conv.id === selectedConversationId}
          onSelect={() => onSelectConversation(conv)}
        />
      ))}
    </nav>
  );
}
