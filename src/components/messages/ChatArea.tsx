
"use client";

import type { ChatConversation, ChatMessage } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { mockUser } from '@/lib/mock-data';
import { useState } from 'react';
import MessageInput from './MessageInput';
import Message from './Message';
import { ScrollArea } from '../ui/scroll-area';

interface ChatAreaProps {
  conversation: ChatConversation;
}

export default function ChatArea({ conversation }: ChatAreaProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(conversation.messages);

  const handleSendMessage = (content: string) => {
    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      author: mockUser,
      content,
      timestamp: new Date().toISOString(),
    };
    setMessages([...messages, newMessage]);
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-4 border-b bg-card p-4">
        <Avatar className="h-10 w-10">
          <AvatarImage src={conversation.avatarUrl} alt={conversation.name} data-ai-hint="avatar" />
          <AvatarFallback>{conversation.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-lg font-semibold">{conversation.name}</h2>
          <p className="text-sm text-muted-foreground">{conversation.description}</p>
        </div>
      </header>

      <ScrollArea className="flex-1 p-4">
         <div className="flex-1 space-y-4">
            {messages.map((message) => (
                <Message key={message.id} message={message} />
            ))}
        </div>
      </ScrollArea>
     
      <footer className="border-t bg-card p-4">
        <MessageInput onSendMessage={handleSendMessage} />
      </footer>
    </div>
  );
}
