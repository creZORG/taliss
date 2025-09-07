
'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { handleCreatePost } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send, Type, Mic, FileText, Vote, PlusCircle, MinusCircle, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { createPost } from '@/lib/post-service';
import { auth } from '@/lib/firebase';
import type { PostType } from '@/lib/types';
import PremiumSubscribeDialog from '@/components/premium/PremiumSubscribeDialog';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/card';


const initialState = {
  message: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="lg">
      {pending ? <Loader2 className="animate-spin" /> : <Send />}
      {pending ? 'Posting...' : 'Create Post'}
    </Button>
  );
}

interface CreatePostDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

const PollCreator = ({ onCharacterChange }: { onCharacterChange: (length: number) => void }) => {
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
        <div className="space-y-4 pt-4">
             <div className="space-y-2">
                <Label htmlFor="content-poll">Poll Question</Label>
                <Textarea id="content-poll" name="content" placeholder="What do you want to ask?" className="min-h-[80px]" onChange={(e) => onCharacterChange(e.target.value.length)} />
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

export default function CreatePostDialog({ isOpen, onOpenChange }: CreatePostDialogProps) {
  const [state, formAction] = useActionState(handleCreatePost, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [activeTab, setActiveTab] = useState<PostType>('text');
  const { profile } = useUser();
  const [characterCount, setCharacterCount] = useState(0);
  const [showPoll, setShowPoll] = useState(false);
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
      setShowPoll(false);
      setCharacterCount(0);
      onOpenChange(false); // Close dialog on success
    }
    if (state.error) {
       toast({
        title: 'Error',
        description: state.error,
        variant: 'destructive',
      });
    }
  }, [state, toast, onOpenChange]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
        // Reset state when closing
        formRef.current?.reset();
        setShowPoll(false);
        setCharacterCount(0);
        setActiveTab('text');
    }
    onOpenChange(open);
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
        pollOptions: showPoll ? pollOptions : undefined,
    };

    // Client-side validation
    if (content.length > characterLimit) {
        toast({ title: 'Error', description: `Content cannot exceed ${characterLimit} characters.`, variant: 'destructive' });
        return;
    }
     if (showPoll && pollOptions.length < 2) {
         toast({ title: 'Error', description: 'A poll must have at least two options.', variant: 'destructive' });
        return;
    }
    if ((postData.type === 'blog' || postData.type === 'statement') && !content.trim()) {
         toast({ title: 'Error', description: 'Content cannot be empty for this post type.', variant: 'destructive' });
        return;
    }

    try {
      await createPost(postData);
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
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <form ref={formRef} onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Create a New Post</DialogTitle>
            </DialogHeader>
            <div className="py-4">
                <input type="hidden" name="type" value={activeTab} />
                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as PostType)} className="w-full">
                    <TabsList className="grid w-full grid-cols-3 mb-4">
                        <TabsTrigger value="text"><Type className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Text</span></TabsTrigger>
                        <TabsTrigger value="statement"><Mic className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Statement</span></TabsTrigger>
                        <TabsTrigger value="blog"><FileText className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Blog</span></TabsTrigger>
                    </TabsList>

                    <div className="p-1 min-h-[150px]">
                        <TabsContent value="text">
                           <div className="space-y-2">
                                <Label htmlFor="content-text" className="sr-only">Post Content</Label>
                                <Textarea 
                                    id="content-text" 
                                    name="content" 
                                    placeholder="What's on your mind? You can include a link or add a poll." 
                                    className="min-h-[120px]" 
                                    onChange={(e) => setCharacterCount(e.target.value.length)} 
                                />
                                {showPoll && <PollCreator onCharacterChange={setCharacterCount} />}
                            </div>
                        </TabsContent>
                         <TabsContent value="statement">
                            <div className="space-y-2">
                                <Label htmlFor="content-statement" className="sr-only">Statement Content</Label>
                                <Textarea 
                                    id="content-statement" 
                                    name="content" 
                                    placeholder="Make a bold statement..." 
                                    className="min-h-[150px] text-xl text-center font-bold p-6 border-2 border-dashed" 
                                    onChange={(e) => setCharacterCount(e.target.value.length)}
                                />
                            </div>
                        </TabsContent>
                         <TabsContent value="blog">
                           <div className="flex flex-col items-center justify-center text-center p-12 bg-secondary/50 rounded-lg border-2 border-dashed h-[150px]">
                                <h3 className="text-xl font-semibold text-foreground">Switch to Full Editor?</h3>
                                <p className="text-muted-foreground max-w-sm mx-auto my-2">The blog editor is best experienced on its own page.</p>
                                <Button type="button" onClick={() => onOpenChange(false)} asChild>
                                    <a href="/create-post">Go to Blog Editor</a>
                                </Button>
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
                <div className="flex justify-between items-center mt-2">
                    <div className="flex items-center gap-2">
                         {activeTab === 'text' && (
                            <Button variant="ghost" size="icon" type="button" onClick={() => setShowPoll(!showPoll)}>
                                <Vote className={showPoll ? 'text-primary' : ''}/>
                            </Button>
                         )}
                         {/* Placeholder for future add media button */}
                    </div>
                    <p className={cn(
                        "text-xs text-muted-foreground text-right",
                         isOverLimit && "text-destructive font-bold"
                    )}>
                        {characterCount}/{characterLimit}
                    </p>
                </div>
            </div>
            <DialogFooter className="mt-4">
                <Button variant="outline" type="button" onClick={() => handleOpenChange(false)}>Cancel</Button>
                <SubmitButton />
            </DialogFooter>
          </form>
      </DialogContent>
    </Dialog>
    <PremiumSubscribeDialog isOpen={isPremiumDialogOpen} onOpenChange={setIsPremiumDialogOpen} />
    </>
  );
}

