
"use client";

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Loader2, Send } from 'lucide-react';
import { handleAddComment } from '@/app/actions';

interface CommentFormProps {
  postId: string;
  parentId?: string;
  onCommentPosted?: () => void;
  showAvatar?: boolean;
  autoFocus?: boolean;
}

const initialState = {
  message: null,
  error: null,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} size="sm">
            {pending ? <Loader2 className="animate-spin"/> : <Send />}
            {pending ? 'Posting...' : 'Post Comment'}
        </Button>
    )
}

export default function CommentForm({ postId, parentId, onCommentPosted, showAvatar = true, autoFocus = false }: CommentFormProps) {
  const [state, formAction] = useActionState(handleAddComment, initialState);
  const { user, profile, loading } = useUser();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state.message) {
        toast({
            title: "Success",
            description: state.message,
        });
        formRef.current?.reset();
        if (onCommentPosted) {
            onCommentPosted();
        }
    }
    if (state.error) {
        toast({
            title: "Error",
            description: state.error,
            variant: "destructive",
        });
    }
  }, [state, toast, onCommentPosted]);
  
  useEffect(() => {
    if (autoFocus && textareaRef.current) {
        textareaRef.current.focus();
    }
  }, [autoFocus]);


  if (loading) {
    return <div>Loading...</div>;
  }
  
  if (!profile || !user) {
    return <p className="text-sm text-muted-foreground">Please log in to comment.</p>
  }
  
  return (
    <form ref={formRef} action={formAction} className="flex items-start gap-4">
      {showAvatar && (
       <Avatar className="h-10 w-10 border-2 border-primary">
          <AvatarImage src={profile.photoURL!} alt={profile.displayName!} data-ai-hint="profile picture" />
          <AvatarFallback>{profile.displayName?.charAt(0)}</AvatarFallback>
      </Avatar>
      )}
      <div className="flex-1 space-y-2">
        <input type="hidden" name="uid" value={user.uid} />
        <input type="hidden" name="postId" value={postId} />
        {parentId && <input type="hidden" name="parentId" value={parentId} />}
        <Textarea
          ref={textareaRef}
          name="content"
          placeholder={parentId ? "Write a reply..." : "Add a comment..."}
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

    