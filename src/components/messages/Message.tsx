
import type { ChatMessage } from '@/lib/types';
import { cn } from '@/lib/utils';
import { mockUser } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import Link from 'next/link';

interface MessageProps {
  message: ChatMessage;
}

export default function Message({ message }: MessageProps) {
  const isOwnMessage = message.author.id === mockUser.id;

  return (
    <div
      className={cn(
        'flex items-end gap-3',
        isOwnMessage ? 'justify-end' : 'justify-start'
      )}
    >
      {!isOwnMessage && (
        <Link href={`/profile/${message.author.username}`}>
            <Avatar className="h-8 w-8">
            <AvatarImage src={message.author.profilePicUrl} alt={message.author.displayName} data-ai-hint="profile picture" />
            <AvatarFallback>{message.author.displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
        </Link>
      )}
      <div
        className={cn(
          'max-w-xs rounded-2xl px-4 py-2 md:max-w-md',
          isOwnMessage
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted'
        )}
      >
        {!isOwnMessage && (
             <Link href={`/profile/${message.author.username}`} className="mb-1 block text-xs font-semibold text-primary hover:underline">
                {message.author.displayName}
            </Link>
        )}
        <p className="text-sm">{message.content}</p>
      </div>
    </div>
  );
}
