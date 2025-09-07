
'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { handleCreatePost } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import Header from '@/components/layout/Header';
import { Loader2, Send, Type, GalleryVertical, Mic, Vote, Link2, FileText, Video } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { PostType } from '@/lib/types';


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
  const [state, formAction] = useFormState(handleCreatePost, initialState);
  const { toast } = useToast();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [activeTab, setActiveTab] = useState<PostType>('text');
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
        <div className="mx-auto w-full max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Create a New Post</CardTitle>
              <CardDescription>
                Select a post type and share your content with the community.
              </CardDescription>
            </CardHeader>
            <CardContent>
                <form ref={formRef} action={formAction}>
                    <input type="hidden" name="type" value={activeTab} />
                    <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as PostType)} className="w-full">
                        <TabsList className="grid w-full grid-cols-3 sm:grid-cols-7 mb-6">
                            <TabsTrigger value="text"><Type className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Text</span></TabsTrigger>
                            <TabsTrigger value="statement"><Mic className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Statement</span></TabsTrigger>
                            <TabsTrigger value="blog"><FileText className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Blog</span></TabsTrigger>
                            <TabsTrigger value="gallery"><GalleryVertical className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Gallery</span></TabsTrigger>
                            <TabsTrigger value="video"><Video className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Video</span></TabsTrigger>
                            <TabsTrigger value="poll"><Vote className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Poll</span></TabsTrigger>
                            <TabsTrigger value="link"><Link2 className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Link</span></TabsTrigger>
                        </TabsList>

                        <div className="p-1 min-h-[250px]">
                            <TabsContent value="text">
                                <div className="space-y-2">
                                    <Label htmlFor="content-text" className="sr-only">Post Content</Label>
                                    <Textarea id="content-text" name="content" placeholder="What's on your mind?" className="min-h-[200px]" />
                                    <p className="text-xs text-muted-foreground text-right">Max 500 characters</p>
                                </div>
                            </TabsContent>
                             <TabsContent value="statement">
                                <div className="space-y-2">
                                    <Label htmlFor="content-statement" className="sr-only">Statement Content</Label>
                                    <Textarea id="content-statement" name="content" placeholder="Make a bold statement..." className="min-h-[200px] text-2xl text-center font-bold p-8 border-2 border-dashed" />
                                    <p className="text-xs text-muted-foreground text-right">Max 280 characters</p>
                                </div>
                            </TabsContent>
                             <TabsContent value="blog" className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title-blog">Blog Title</Label>
                                    <Input id="title-blog" name="title" placeholder="Your amazing blog title" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="content-blog">Blog Content</Label>
                                    <Textarea id="content-blog" name="content" placeholder="Tell your story..." className="min-h-[300px]" />
                                    <p className="text-xs text-muted-foreground text-right">Supports Markdown</p>
                                </div>
                            </TabsContent>
                            <TabsContent value="gallery"><ComingSoonTab title="Gallery Posts"/></TabsContent>
                            <TabsContent value="video"><ComingSoonTab title="Video Posts"/></TabsContent>
                            <TabsContent value="poll"><ComingSoonTab title="Polls"/></TabsContent>
                            <TabsContent value="link"><ComingSoonTab title="Link Previews"/></TabsContent>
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
