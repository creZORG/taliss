
import type { ChatMessage } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import Link from 'next/link';

interface MessageProps {
  message: ChatMessage;
  currentUserId: string;
}

export default function Message({ message, currentUserId }: MessageProps) {
  const isOwnMessage = message.authorUid === currentUserId;
  const author = message.author;
  const isGroupChat = message.conversationType === 'group';

  return (
    <div
      className={cn(
        'flex items-end gap-3',
        isOwnMessage ? 'justify-end' : 'justify-start'
      )}
    >
      {!isOwnMessage && author && (
        <Link href={`/profile/${author.username}`}>
            <Avatar className="h-8 w-8">
            <AvatarImage src={author.photoURL} alt={author.displayName} data-ai-hint="profile picture" />
            <AvatarFallback>{author.displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
        </Link>
      )}
      <div
        className={cn(
          'max-w-xs rounded-2xl px-4 py-2 md:max-w-md',
          isOwnMessage
            ? 'bg-primary text-primary-foreground'
            : isGroupChat ? 'bg-secondary' : 'bg-muted'
        )}
      >
        {!isOwnMessage && author && isGroupChat && (
             <Link href={`/profile/${author.username}`} className="mb-1 block text-xs font-semibold text-primary hover:underline">
                {author.displayName}
            </Link>
        )}
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}
