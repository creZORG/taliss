
"use client";

import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Send } from 'lucide-react';

interface MessageInputProps {
  onSendMessage: (content: string) => void;
}

export default function MessageInput({ onSendMessage }: MessageInputProps) {
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSendMessage(content);
    setContent('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 bg-muted p-2 rounded-lg">
      <Input
        type="text"
        placeholder="Type a message..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        autoComplete="off"
        className="bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0"
      />
      <Button type="submit" size="icon" disabled={!content.trim()} className="rounded-full">
        <Send />
        <span className="sr-only">Send Message</span>
      </Button>
    </form>
  );
}
