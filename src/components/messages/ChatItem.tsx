
import type { ChatConversation } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';

interface ChatItemProps {
  conversation: ChatConversation;
  isSelected: boolean;
  onSelect: () => void;
}

export default function ChatItem({ conversation, isSelected, onSelect }: ChatItemProps) {
    const lastMessage = conversation.messages[conversation.messages.length - 1];

  return (
    <button
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-accent",
        isSelected ? "bg-accent text-accent-foreground" : ""
      )}
    >
      <Avatar className="h-12 w-12">
        <AvatarImage src={conversation.avatarUrl} alt={conversation.name} data-ai-hint="avatar" />
        <AvatarFallback>{conversation.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 overflow-hidden">
        <div className="flex items-baseline justify-between">
            <p className="truncate font-semibold">{conversation.name}</p>
            <p className="text-xs text-muted-foreground">
                {new Date(lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
        </div>
        <p className="truncate text-sm text-muted-foreground">
            {lastMessage.content}
        </p>
      </div>
    </button>
  );
}
