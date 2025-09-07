

"use client";

import type { ChatConversation, ChatMessage } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useUser } from '@/hooks/use-user';
import { useState, useEffect } from 'react';
import MessageInput from './MessageInput';
import Message from './Message';
import { ScrollArea } from '../ui/scroll-area';
import { getMessagesForConversation, sendMessage } from '@/lib/chat-service';

interface ChatAreaProps {
  conversation: ChatConversation;
}

export default function ChatArea({ conversation }: ChatAreaProps) {
  const { user } = useUser();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);

  // Determine display name and avatar for the header
  const otherParticipant = conversation.participants.find(p => p.uid !== user?.uid);
  const displayName = conversation.type === 'dm' ? otherParticipant?.displayName : conversation.groupName;
  const displayAvatar = conversation.type === 'dm' ? otherParticipant?.photoURL : conversation.groupAvatar;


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
      // Handle error with a toast in a real app
    }
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-4 border-b bg-card p-4">
        <Avatar className="h-10 w-10">
          <AvatarImage src={displayAvatar} alt={displayName} data-ai-hint="avatar" />
          <AvatarFallback>{displayName?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-lg font-semibold">{displayName}</h2>
          {/* Add member count or status for group chats */}
        </div>
      </header>

      <ScrollArea className="flex-1 p-4">
         <div className="flex-1 space-y-4">
            {loading ? (
                <div className="text-center">Loading messages...</div>
            ) : (
                 messages.map((message) => (
                    <Message key={message.id} message={message} currentUserId={user!.uid} />
                ))
            )}
        </div>
      </ScrollArea>
     
      <footer className="border-t bg-card p-4">
        <MessageInput onSendMessage={handleSendMessage} />
      </footer>
    </div>
  );
}
