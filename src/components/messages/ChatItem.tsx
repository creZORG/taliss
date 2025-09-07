

import type { ChatConversation } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface ChatItemProps {
  conversation: ChatConversation;
  isSelected: boolean;
  onSelect: () => void;
  currentUserId: string;
}

export default function ChatItem({ conversation, isSelected, onSelect, currentUserId }: ChatItemProps) {
    const lastMessage = conversation.lastMessage;
    
    // For DMs, get the other participant's info for display
    const otherParticipant = conversation.participants.find(p => p.uid !== currentUserId);
    const displayName = conversation.type === 'dm' ? otherParticipant?.displayName : conversation.groupName;
    const displayAvatar = conversation.type === 'dm' ? otherParticipant?.photoURL : conversation.groupAvatar;

    const timeAgo = lastMessage?.createdAt ? formatDistanceToNow(lastMessage.createdAt.toDate(), { addSuffix: true }) : '';

  return (
    <button
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-accent",
        isSelected ? "bg-accent text-accent-foreground" : ""
      )}
    >
      <Avatar className="h-12 w-12">
        <AvatarImage src={displayAvatar} alt={displayName} data-ai-hint="avatar" />
        <AvatarFallback>{displayName?.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 overflow-hidden">
        <div className="flex items-baseline justify-between">
            <p className="truncate font-semibold">{displayName}</p>
            <p className="text-xs text-muted-foreground whitespace-nowrap">
                {timeAgo}
            </p>
        </div>
        <p className="truncate text-sm text-muted-foreground">
            {lastMessage?.content || 'No messages yet'}
        </p>
      </div>
    </button>
  );
}
