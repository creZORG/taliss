
"use client";

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Loader2, Send } from 'lucide-react';
import { handleAddComment } from '@/app/actions';
import { addCommentToPost } from '@/lib/post-service';
import { auth } from '@/lib/firebase';

interface CommentFormProps {
  postId: string;
}

const initialState = {
  error: null,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="animate-spin"/> : <Send />}
            Post Comment
        </Button>
    )
}

export default function CommentForm({ postId }: CommentFormProps) {
  const [state, formAction] = useActionState(handleAddComment, initialState);
  const { profile, loading, user } = useUser();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state.error) {
        toast({
            title: "Error",
            description: state.error,
            variant: "destructive",
        });
    }
  }, [state, toast]);

  if (loading) {
    return <div>Loading...</div>;
  }
  
  if (!profile) {
    return <p className="text-sm text-muted-foreground">Please log in to comment.</p>
  }
  
 const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const content = contentRef.current?.value;

    if (!auth.currentUser) {
        toast({ title: 'Error', description: 'Authentication still loading. Please try again in a moment.', variant: 'destructive' });
        return;
    }
    if (!content || content.trim() === '') {
        toast({ title: 'Error', description: 'Comment cannot be empty.', variant: 'destructive' });
        return;
    }

    try {
      // 1. Call client-side function to write to DB
      await addCommentToPost(postId, content);

      // 2. Call server action to revalidate path
      formAction(formData);
      
      // 3. Clear the form on success
      formRef.current?.reset();
       toast({
        title: "Success",
        description: "Your comment has been posted.",
      });

    } catch (error) {
      console.error("Error creating comment:", error);
      toast({
        title: "Error",
        description: (error as Error).message || "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };


  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex items-start gap-4">
       <Avatar className="h-10 w-10 border-2 border-primary">
          <AvatarImage src={profile.photoURL!} alt={profile.displayName!} data-ai-hint="profile picture" />
          <AvatarFallback>{profile.displayName?.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-2">
        <input type="hidden" name="postId" value={postId} />
        <Textarea
          ref={contentRef}
          name="content"
          placeholder="Add a comment..."
          className="w-full"
          required
        />
        <div className="flex justify-end">
            <SubmitButton />
        </div>
      </div>
    </form>
  );
}
