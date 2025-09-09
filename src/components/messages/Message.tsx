
'use client';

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


function renderContent(content: string) {
    const parts = content.split(/(@\w+)/g);
    return parts.map((part, index) => {
        if (part.startsWith('@')) {
            const username = part.substring(1);
            return (
                <Link key={index} href={`/profile/${username}`} className="text-primary font-semibold hover:underline">
                    {part}
                </Link>
            )
        }
        return part;
    });
}

export default function Message({ message, currentUserId, conversation }: MessageProps) {
  const isOwnMessage = message.authorUid === currentUserId;
  const author = message.author;
  const isRandomChat = conversation.type === 'random';
  const isClanChat = conversation.type === 'group';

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

  const AuthorName = () => {
    const time = message.createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || '';
    if (isOwnMessage) {
        return (
             <div className="mb-1 flex items-baseline gap-2 justify-end">
                <span className="text-xs text-muted-foreground">{time}</span>
                <span className="font-semibold text-sm">You</span>
            </div>
        )
    }
    return (
        <div className="mb-1 flex items-baseline gap-2">
            <span className="font-semibold text-sm">{authorDisplayName}</span>
            <span className="text-xs text-muted-foreground">{time}</span>
        </div>
    )
  }

  return (
    <div
      className={cn(
        'flex items-start gap-3 w-full',
        isOwnMessage ? 'justify-end' : 'justify-start'
      )}
    >
      {!isOwnMessage && (
        allowProfileLink && authorUsername ? (
            <Link href={`/profile/${authorUsername}`} className="mt-6">
                <AuthorAvatar />
            </Link>
        ) : (
             <div className="mt-6"><AuthorAvatar /></div>
        )
      )}
      <div className="w-full max-w-md">
        <AuthorName />
        <div
            className={cn(
            'rounded-2xl px-4 py-2',
            isOwnMessage
                ? 'bg-primary text-primary-foreground rounded-br-none'
                : (isClanChat ? 'bg-secondary/70 rounded-bl-none' : 'bg-muted rounded-bl-none')
            )}
        >
            <p className="text-sm whitespace-pre-wrap">{renderContent(message.content)}</p>
        </div>
      </div>
       {isOwnMessage && (
          <div className="mt-6">
            <AuthorAvatar />
          </div>
      )}
    </div>
  );
}
