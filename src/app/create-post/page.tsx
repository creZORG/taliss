
'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { handleCreatePost } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import Header from '@/components/layout/Header';
import { Loader2, Send, Type, Mic, FileText, PlusCircle, MinusCircle, Vote, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import type { PostType } from '@/lib/types';
import { createPost } from '@/lib/post-service';
import { auth } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import PremiumSubscribeDialog from '@/components/premium/PremiumSubscribeDialog';


const initialState = {
  message: null,
  error: null,
};

function SubmitButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || disabled} size="lg" className="w-full md:w-auto">
      {pending ? <Loader2 className="animate-spin" /> : <Send />}
      {pending ? 'Posting...' : 'Create Post'}
    </Button>
  );
}

export default function CreatePostPage() {
  const [state, formAction] = useActionState(handleCreatePost, initialState);
  const { toast } = useToast();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [activeTab, setActiveTab] = useState<PostType>('blog');
  const { user, profile, loading } = useUser();
  const [characterCount, setCharacterCount] = useState(0);
  const [isPremiumDialogOpen, setIsPremiumDialogOpen] = useState(false);

  const characterLimit = useMemo(() => profile?.isPremium ? 3000 : 300, [profile]);
  const isOverLimit = !profile?.isPremium && characterCount > characterLimit;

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
  
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setCharacterCount(e.target.value.length);
  }
  
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    // This is a client-side check to prevent form submission if the user isn't fully authenticated yet.
    if (!auth.currentUser) {
        toast({ title: 'Error', description: 'Authentication still loading. Please try again in a moment.', variant: 'destructive' });
        return;
    }

    const pollOptions = formData.getAll('pollOptions[]').filter(opt => typeof opt === 'string' && opt.trim() !== '') as string[];
    
    // Extract link from content if it exists
    const content = formData.get('content') as string || '';
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const links = content.match(urlRegex);
    const linkUrl = links ? links[0] : undefined;

    const postData = {
        type: formData.get('type') as PostType,
        content: content,
        title: formData.get('title') as string | undefined,
        linkUrl: linkUrl,
        pollOptions: pollOptions.length > 0 ? pollOptions : undefined,
    };

    // Client-side validation
    const contentLength = postData.content?.length || 0;
    if (contentLength > characterLimit) {
        toast({ title: 'Error', description: `Content cannot exceed ${characterLimit} characters.`, variant: 'destructive' });
        return;
    }
     if (postData.pollOptions && postData.pollOptions.length < 2) {
         toast({ title: 'Error', description: 'A poll must have at least two options.', variant: 'destructive' });
        return;
    }
    if ((postData.type === 'blog' || postData.type === 'statement') && (!postData.content || postData.content.trim().length === 0)) {
         toast({ title: 'Error', description: 'Content cannot be empty for this post type.', variant: 'destructive' });
        return;
    }

    try {
      // 1. Call client-side function to write to DB
      await createPost(postData);

      // 2. Call server action to revalidate path
      formAction(formData);

    } catch (error) {
      console.error("Error creating post:", error);
      toast({
        title: "Error Creating Post",
        description: (error as Error).message || "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto w-full max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Create a New Post</CardTitle>
              <CardDescription>
                Select a post type and share your content with the community.
              </CardDescription>
            </CardHeader>
            <CardContent>
                <form ref={formRef} onSubmit={handleSubmit}>
                    <input type="hidden" name="type" value={activeTab} />
                    <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as PostType)} className="w-full">
                        <TabsList className="grid w-full grid-cols-3 mb-6">
                            <TabsTrigger value="text"><Type className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Text</span></TabsTrigger>
                            <TabsTrigger value="statement"><Mic className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Statement</span></TabsTrigger>
                            <TabsTrigger value="blog"><FileText className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Blog</span></TabsTrigger>
                        </TabsList>

                        <div className="p-1 min-h-[350px]">
                            <TabsContent value="text">
                                {/* This tab is minimal on this page, directing to modal */}
                                <div className="flex flex-col items-center justify-center text-center p-12 bg-secondary/50 rounded-lg border-2 border-dashed h-[350px]">
                                    <h3 className="text-xl font-semibold text-foreground">Creating a Quick Post?</h3>
                                    <p className="text-muted-foreground max-w-sm mx-auto my-2">For text, links, and polls, use the floating '+' button for a faster experience.</p>
                                </div>
                            </TabsContent>
                             <TabsContent value="statement">
                                <div className="space-y-2">
                                    <Label htmlFor="content-statement" className="sr-only">Statement Content</Label>
                                    <Textarea id="content-statement" name="content" placeholder="Make a bold statement..." className="min-h-[300px] text-2xl text-center font-bold p-8 border-2 border-dashed" onChange={handleContentChange} />
                                     <p className={cn(
                                        "text-xs text-muted-foreground text-right",
                                        isOverLimit && "text-destructive font-bold"
                                      )}>
                                        {characterCount}/{characterLimit}
                                    </p>
                                </div>
                            </TabsContent>
                             <TabsContent value="blog" className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title-blog">Blog Title</Label>
                                    <Input id="title-blog" name="title" placeholder="Your amazing blog title" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="content-blog">Blog Content</Label>
                                    <Textarea id="content-blog" name="content" placeholder="Tell your story..." className="min-h-[300px]" onChange={handleContentChange} />
                                    <p className={cn(
                                        "text-xs text-muted-foreground text-right",
                                        isOverLimit && "text-destructive font-bold"
                                      )}>
                                        {characterCount}/{characterLimit} (Supports Markdown)
                                    </p>
                                </div>
                            </TabsContent>
                        </div>
                    </Tabs>
                     {isOverLimit && (
                        <Card className="mt-4 border-destructive bg-destructive/10">
                            <CardContent className="p-4 text-center text-sm">
                                <p className="font-semibold text-destructive-foreground">You've exceeded the {characterLimit} character limit.</p>
                                <p className="text-muted-foreground mt-1">You can create a threaded post, or get 10x the limit with Premium.</p>
                                <div className="flex gap-4 justify-center mt-3">
                                    <Button type="button" variant="outline" onClick={() => toast({ title: "Coming Soon!", description: "Threaded posts are not yet available."})}>Create Thread</Button>
                                    <Button type="button" onClick={() => setIsPremiumDialogOpen(true)}>
                                        <Sparkles className="mr-2" />
                                        Go Premium
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                    <div className="flex justify-end gap-4 mt-6">
                        <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
                        <SubmitButton disabled={isOverLimit} />
                    </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
    <PremiumSubscribeDialog isOpen={isPremiumDialogOpen} onOpenChange={setIsPremiumDialogOpen} />
    </>
  );
}
