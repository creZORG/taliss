
'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { handleCreatePost } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import Header from '@/components/layout/Header';
import { Loader2, Send, Type, GalleryVertical, Mic, Vote, Link2, FileText, Video, PlusCircle, MinusCircle } from 'lucide-react';
import { useEffect, useRef, useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { PostType } from '@/lib/types';
import { createPost } from '@/lib/post-service';
import * as z from 'zod';


const initialState = {
  message: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="lg" className="w-full md:w-auto">
      {pending ? <Loader2 className="animate-spin" /> : <Send />}
      Create Post
    </Button>
  );
}

const ComingSoonTab = ({ title }: { title: string }) => (
    <div className="flex flex-col items-center justify-center text-center p-12 bg-secondary/50 rounded-lg border-2 border-dashed">
        <h3 className="text-xl font-semibold text-foreground">{title}</h3>
        <p className="text-muted-foreground">This feature is coming soon. Stay tuned!</p>
    </div>
)

export default function CreatePostPage() {
  const [state, formAction] = useActionState(handleCreatePost, initialState);
  const { toast } = useToast();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [activeTab, setActiveTab] = useState<PostType>('text');
  const { user, profile, loading } = useUser();
  const [characterCount, setCharacterCount] = useState(0);

  const characterLimit = useMemo(() => profile?.isPremium ? 3000 : 300, [profile]);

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
    
    if (!user) {
        toast({ title: 'Error', description: 'You must be logged in to post.', variant: 'destructive' });
        return;
    }

    const pollOptions = formData.getAll('pollOptions[]').filter(opt => typeof opt === 'string' && opt.trim() !== '') as string[];
    
    const postData = {
        type: formData.get('type') as PostType,
        content: formData.get('content') as string,
        title: formData.get('title') as string | undefined,
        linkUrl: formData.get('linkUrl') as string | undefined,
        pollOptions: pollOptions.length > 0 ? pollOptions : undefined,
    };

    // Client-side validation
    const contentLength = postData.content?.length || 0;
    if (contentLength > characterLimit) {
        toast({ title: 'Error', description: `Content cannot exceed ${characterLimit} characters.`, variant: 'destructive' });
        return;
    }
     if (postData.type === 'poll' && (!postData.pollOptions || postData.pollOptions.length < 2)) {
         toast({ title: 'Error', description: 'A poll must have at least two options.', variant: 'destructive' });
        return;
    }
     if (postData.type === 'link' && !z.string().url().safeParse(postData.linkUrl).success) {
        toast({ title: 'Error', description: 'Please enter a valid URL for the link.', variant: 'destructive' });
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


  const PollCreator = () => {
    const [options, setOptions] = useState(['', '']);
    
    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    }

    const addOption = () => {
        if (options.length < 5) {
            setOptions([...options, '']);
        }
    }
    
    const removeOption = (index: number) => {
        if (options.length > 2) {
            const newOptions = [...options];
            newOptions.splice(index, 1);
            setOptions(newOptions);
        }
    }

    return (
        <div className="space-y-4">
             <div className="space-y-2">
                <Label htmlFor="content-poll">Poll Question</Label>
                <Textarea id="content-poll" name="content" placeholder="What do you want to ask?" className="min-h-[100px]" onChange={handleContentChange} />
                <p className="text-xs text-muted-foreground text-right">{characterCount}/{characterLimit}</p>
            </div>
            <div className="space-y-3">
                <Label>Poll Options</Label>
                {options.map((option, index) => (
                    <div key={index} className="flex items-center gap-2">
                        <Input 
                            name="pollOptions[]"
                            placeholder={`Option ${index + 1}`}
                            value={option}
                            onChange={(e) => handleOptionChange(index, e.target.value)}
                        />
                         {options.length > 2 && (
                            <Button variant="ghost" size="icon" type="button" onClick={() => removeOption(index)}>
                                <MinusCircle className="text-destructive" />
                            </Button>
                        )}
                    </div>
                ))}
            </div>
            <div className="flex items-center gap-4">
                {options.length < 5 && (
                    <Button variant="outline" type="button" onClick={addOption}>
                        <PlusCircle className="mr-2"/> Add Option
                    </Button>
                )}
                 <p className="text-xs text-muted-foreground">Max 5 options.</p>
            </div>
        </div>
    )
  }

  return (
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
                        <TabsList className="grid w-full grid-cols-4 sm:grid-cols-7 mb-6">
                            <TabsTrigger value="text"><Type className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Text</span></TabsTrigger>
                            <TabsTrigger value="statement"><Mic className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Statement</span></TabsTrigger>
                            <TabsTrigger value="blog"><FileText className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Blog</span></TabsTrigger>
                            <TabsTrigger value="images"><GalleryVertical className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Images</span></TabsTrigger>
                            <TabsTrigger value="video"><Video className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Video</span></TabsTrigger>
                            <TabsTrigger value="poll"><Vote className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Poll</span></TabsTrigger>
                            <TabsTrigger value="link"><Link2 className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Link</span></TabsTrigger>
                        </TabsList>

                        <div className="p-1 min-h-[250px]">
                            <TabsContent value="text">
                                <div className="space-y-2">
                                    <Label htmlFor="content-text" className="sr-only">Post Content</Label>
                                    <Textarea id="content-text" name="content" placeholder="What's on your mind?" className="min-h-[200px]" onChange={handleContentChange} />
                                    <p className="text-xs text-muted-foreground text-right">{characterCount}/{characterLimit}</p>
                                </div>
                            </TabsContent>
                             <TabsContent value="statement">
                                <div className="space-y-2">
                                    <Label htmlFor="content-statement" className="sr-only">Statement Content</Label>
                                    <Textarea id="content-statement" name="content" placeholder="Make a bold statement..." className="min-h-[200px] text-2xl text-center font-bold p-8 border-2 border-dashed" onChange={handleContentChange} />
                                     <p className="text-xs text-muted-foreground text-right">{characterCount}/{characterLimit}</p>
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
                                    <p className="text-xs text-muted-foreground text-right">{characterCount}/{characterLimit} (Supports Markdown)</p>
                                </div>
                            </TabsContent>
                            <TabsContent value="images"><ComingSoonTab title="Image Posts"/></TabsContent>
                            <TabsContent value="video"><ComingSoonTab title="Video Posts"/></TabsContent>
                            <TabsContent value="poll"><PollCreator /></TabsContent>
                            <TabsContent value="link" className="space-y-4">
                               <div className="space-y-2">
                                    <Label htmlFor="linkUrl-link">URL</Label>
                                    <Input id="linkUrl-link" name="linkUrl" placeholder="https://example.com" />
                                </div>
                                 <div className="space-y-2">
                                    <Label htmlFor="content-link">Your thoughts (optional)</Label>
                                    <Textarea id="content-link" name="content" placeholder="Add a comment about this link..." className="min-h-[150px]" onChange={handleContentChange} />
                                    <p className="text-xs text-muted-foreground text-right">{characterCount}/{characterLimit}</p>
                                </div>
                            </TabsContent>
                        </div>
                    </Tabs>
                    <div className="flex justify-end gap-4 mt-6">
                        <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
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
