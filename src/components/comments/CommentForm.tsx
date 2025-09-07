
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
  const { profile, loading } = useUser();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.error) {
        toast({
            title: "Error",
            description: state.error,
            variant: "destructive",
        });
    } else if (state === initialState && formRef.current) {
        // Successfully submitted and state has been reset
        formRef.current.reset();
    }
  }, [state, toast]);

  if (loading) {
    return <div>Loading...</div>;
  }
  
  if (!profile) {
    return <p className="text-sm text-muted-foreground">Please log in to comment.</p>
  }
  
  const handleFormAction = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (auth.currentUser) {
        try {
            const token = await auth.currentUser.getIdToken();
            formData.set('idToken', token);
            formAction(formData);
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Could not authenticate. Please try again.',
                variant: 'destructive',
            });
        }
    } else {
        toast({
            title: 'Error',
            description: 'You must be logged in to comment.',
            variant: 'destructive',
        });
    }
  };

  return (
    <form ref={formRef} onSubmit={handleFormAction} className="flex items-start gap-4">
       <Avatar className="h-10 w-10 border-2 border-primary">
          <AvatarImage src={profile.photoURL!} alt={profile.displayName!} data-ai-hint="profile picture" />
          <AvatarFallback>{profile.displayName?.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-2">
        <input type="hidden" name="postId" value={postId} />
        <input type="hidden" name="idToken" />
        <Textarea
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
