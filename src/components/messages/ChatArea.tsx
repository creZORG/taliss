
"use client";

import type { ChatConversation, ChatMessage, AnonymousParticipantData } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useUser } from '@/hooks/use-user';
import { useState, useEffect } from 'react';
import MessageInput from './MessageInput';
import Message from './Message';
import { ScrollArea } from '../ui/scroll-area';
import { getMessagesForConversation, sendMessage } from '@/lib/chat-service';
import { Button } from '../ui/button';
import { LogOut } from 'lucide-react';
import { leaveRandomChat } from '@/lib/random-chat-service';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface ChatAreaProps {
  conversation: ChatConversation;
}

function getAnonymousDisplayName(participant: AnonymousParticipantData) {
    return `${participant.age}, ${participant.gender}, from ${participant.country}`;
}

export default function ChatArea({ conversation }: ChatAreaProps) {
  const { user } = useUser();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const router = useRouter();

  // Determine display name and avatar for the header
  const isRandomChat = conversation.type === 'random';

  let displayName: string | undefined;
  let displayAvatar: string | undefined;

  if (isRandomChat) {
      const otherParticipant = conversation.participants.find(p => p.uid !== user?.uid) as AnonymousParticipantData | undefined;
      displayName = otherParticipant ? getAnonymousDisplayName(otherParticipant) : 'Anonymous User';
      displayAvatar = `https://placehold.co/100x100/374151/FFFFFF?text=?`;
  } else if (conversation.type === 'dm') {
      const otherParticipant = conversation.participants.find(p => p.uid !== user?.uid);
      displayName = otherParticipant?.displayName;
      displayAvatar = otherParticipant?.photoURL;
  } else {
      displayName = conversation.groupName;
      displayAvatar = conversation.groupAvatar;
  }

  useEffect(() => {
    setLoading(true);
    const unsubscribe = getMessagesForConversation(conversation.id, (loadedMessages) => {
        setMessages(loadedMessages);
        setLoading(false);
    });
    return () => unsubscribe();
  }, [conversation.id]);

  const handleSendMessage = async (content: string) => {
    if (!user) return;
    try {
      await sendMessage(conversation.id, user.uid, content);
    } catch (error) {
      console.error("Failed to send message: ", error);
      toast({title: "Error", description: "Failed to send message.", variant: "destructive"});
    }
  };

  const handleLeaveRandomChat = async () => {
      try {
          await leaveRandomChat(conversation.id);
          toast({ title: "Chat Ended", description: "The conversation has been deleted."});
          router.push('/messages');
      } catch (error) {
          toast({ title: "Error", description: "Could not leave the chat.", variant: "destructive"});
      }
  }

  return (
    <div className="flex h-full flex-col bg-background">
      <header className="flex items-center justify-between gap-4 border-b p-4">
        <div className="flex items-center gap-4">
            <Avatar className="h-10 w-10">
            <AvatarImage src={displayAvatar} alt={displayName} data-ai-hint="avatar" />
            <AvatarFallback>{displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
            <h2 className="text-lg font-semibold">{displayName}</h2>
            {isRandomChat && <p className="text-xs text-muted-foreground">This chat is anonymous and will be deleted when you leave.</p>}
            </div>
        </div>
        {isRandomChat && (
            <Button variant="destructive" size="sm" onClick={handleLeaveRandomChat}>
                <LogOut className="mr-2" />
                Leave Chat
            </Button>
        )}
      </header>

      <ScrollArea className="flex-1 p-4">
         <div className="flex-1 space-y-4">
            {loading ? (
                <div className="text-center">Loading messages...</div>
            ) : (
                 messages.map((message) => (
                    <Message key={message.id} message={message} currentUserId={user!.uid} conversation={conversation} />
                ))
            )}
        </div>
      </ScrollArea>
     
      <footer className="border-t p-4">
        <MessageInput onSendMessage={handleSendMessage} />
      </footer>
    </div>
  );
}
