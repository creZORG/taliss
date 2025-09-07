
'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { handleCreatePost } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import Header from '@/components/layout/Header';
import { Loader2, Send, Clapperboard } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import { Alert, AlertDescription } from '@/components/ui/alert';

const initialState = {
  message: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <Send />}
      Create Post
    </Button>
  );
}

export default function CreatePostPage() {
  const [state, formAction] = useFormState(handleCreatePost, initialState);
  const { toast } = useToast();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const { user, loading } = useUser();

  useEffect(() => {
    if (state.message) {
      toast({
        title: 'Success!',
        description: state.message,
      });
      formRef.current?.reset();
      router.push('/');
    }
    if (state.error) {
       toast({
        title: 'Error',
        description: state.error,
        variant: 'destructive',
      });
    }
  }, [state, toast, router]);

  if(loading) {
    return <div className="flex min-h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>
  }

  if(!user) {
    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex flex-1 items-center justify-center p-4">
                 <Card className="w-full max-w-lg text-center">
                    <CardHeader>
                        <CardTitle>Authentication Required</CardTitle>
                        <CardDescription>You need to be logged in to create a post.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/login">Login</Link>
                        </Button>
                    </CardContent>
                </Card>
            </main>
        </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto w-full max-w-xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Clapperboard className="text-primary" />
                Create a New Post
              </CardTitle>
              <CardDescription>
                Share your thoughts, creations, or updates with the community.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form ref={formRef} action={formAction} className="space-y-6">
                <div className="space-y-2">
                  <Textarea
                    name="content"
                    placeholder="What's on your mind?"
                    className="min-h-[150px] resize-none"
                    required
                    maxLength={500}
                  />
                  <p className="text-right text-xs text-muted-foreground">Max 500 characters</p>
                </div>

                <Alert variant="destructive">
                  <AlertDescription>
                    Image and video uploads are not yet supported in this version. This feature will be added soon.
                  </AlertDescription>
                </Alert>

                <div className="flex justify-end gap-4">
                  <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                  <SubmitButton />
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
