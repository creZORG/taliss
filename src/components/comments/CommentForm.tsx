
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { mockUser } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Send } from 'lucide-react';

interface CommentFormProps {
  onSubmit: (content: string) => void;
}

export default function CommentForm({ onSubmit }: CommentFormProps) {
  const [content, setContent] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    
    // Optimistically update UI via parent
    onSubmit(content);
    
    // Clear the textarea
    setContent('');

    // Show toast as placeholder for backend call
    toast({
      title: "Comment Submitted",
      description: "Your comment has been posted (frontend simulation).",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-4">
       <Avatar className="h-10 w-10 border-2 border-primary">
          <AvatarImage src={mockUser.profilePicUrl} alt={mockUser.displayName} data-ai-hint="profile picture" />
          <AvatarFallback>{mockUser.displayName.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add a comment..."
          className="w-full"
        />
        <div className="flex justify-end">
            <Button type="submit" disabled={!content.trim()}>
                <Send className="mr-2" />
                Post Comment
            </Button>
        </div>
      </div>
    </form>
  );
}
