
import type { ChatMessage, ChatConversation, AnonymousParticipantData } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import Link from 'next/link';

interface MessageProps {
  message: ChatMessage;
  currentUserId: string;
  conversation: ChatConversation;
}

function getAnonymousDisplayName(participant: AnonymousParticipantData | undefined) {
    if (!participant) return "Anonymous";
    return `${participant.age}, ${participant.gender}`;
}


export default function Message({ message, currentUserId, conversation }: MessageProps) {
  const isOwnMessage = message.authorUid === currentUserId;
  const author = message.author;
  const isRandomChat = conversation.type === 'random';

  let authorDisplayName: string;
  let authorAvatar: string | undefined;
  let authorUsername: string | undefined;
  let allowProfileLink = !isRandomChat;

   if (isRandomChat) {
        const participantData = conversation.participants.find(p => p.uid === message.authorUid) as AnonymousParticipantData | undefined;
        authorDisplayName = getAnonymousDisplayName(participantData);
        authorAvatar = `https://placehold.co/100x100/374151/FFFFFF?text=?`;
        authorUsername = "anonymous";
    } else {
        authorDisplayName = author?.displayName || "User";
        authorAvatar = author?.photoURL;
        authorUsername = author?.username;
    }

  const AuthorAvatar = () => (
      <Avatar className="h-8 w-8">
        <AvatarImage src={authorAvatar} alt={authorDisplayName} data-ai-hint="profile picture" />
        <AvatarFallback>{authorDisplayName?.charAt(0)}</AvatarFallback>
    </Avatar>
  )

  return (
    <div
      className={cn(
        'flex items-end gap-3',
        isOwnMessage ? 'justify-end' : 'justify-start'
      )}
    >
      {!isOwnMessage && (
        allowProfileLink && authorUsername ? (
            <Link href={`/profile/${authorUsername}`}>
                <AuthorAvatar />
            </Link>
        ) : (
             <AuthorAvatar />
        )
      )}
      <div
        className={cn(
          'max-w-xs rounded-2xl px-4 py-2 md:max-w-md',
          isOwnMessage
            ? 'bg-primary text-primary-foreground'
            : conversation.type === 'group' ? 'bg-secondary' : 'bg-muted'
        )}
      >
        {!isOwnMessage && conversation.type === 'group' && (
             <Link href={`/profile/${authorUsername}`} className="mb-1 block text-xs font-semibold text-primary hover:underline">
                {authorDisplayName}
            </Link>
        )}
         {!isOwnMessage && conversation.type === 'random' && (
             <p className="mb-1 block text-xs font-semibold text-primary">
                {authorDisplayName}
            </p>
        )}
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}
