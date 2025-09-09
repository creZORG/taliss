

'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { handleCreatePost, handleCreateThread } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send, Type, Mic, FileText, Vote, PlusCircle, MinusCircle, Sparkles, Image as ImageIcon, Link as LinkIcon, Users, FileWarning, Megaphone, Flame } from 'lucide-react';
import { useEffect, useRef, useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import type { PostType, Tribe } from '@/lib/types';
import PremiumSubscribeDialog from '@/components/premium/PremiumSubscribeDialog';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/card';
import { Switch } from '../ui/switch';
import { ScrollArea } from '../ui/scroll-area';
import { getTribeById } from '@/lib/tribe-service';


const initialState = {
  message: null,
  error: null,
};

function SubmitButton({ disabled, children }: { disabled: boolean, children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || disabled} size="lg">
      {pending ? <Loader2 className="animate-spin" /> : <Send />}
      {pending ? 'Posting...' : children}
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
  const [postState, postFormAction] = useActionState(handleCreatePost, initialState);
  const [threadState, threadFormAction] = useActionState(handleCreateThread, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [activeTab, setActiveTab] = useState<PostType>('text');
  const { user, profile } = useUser();
  const [content, setContent] = useState('');
  const [characterCount, setCharacterCount] = useState(0);
  const [showPoll, setShowPoll] = useState(false);
  const [showMediaInput, setShowMediaInput] = useState(false);
  const [isPremiumDialogOpen, setIsPremiumDialogOpen] = useState(false);
  const [postToTribe, setPostToTribe] = useState(false);
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  
  // New states for thread preview
  const [threadPreview, setThreadPreview] = useState<string[] | null>(null);
  const [threadMediaUrl, setThreadMediaUrl] = useState('');

  const [isTribeLeader, setIsTribeLeader] = useState(false);
  
  useEffect(() => {
    async function checkLeadership() {
        if (!profile?.tribe?.id || !user) {
            setIsTribeLeader(false);
            return;
        }
        const tribe = await getTribeById(profile.tribe.id);
        if (tribe) {
            const userRole = tribe.roles[user.uid];
            setIsTribeLeader(userRole === 'leader' || userRole === 'elder');
        } else {
            setIsTribeLeader(false);
        }
    }
    checkLeadership();
  }, [profile?.tribe?.id, user]);


  const characterLimit = useMemo(() => {
      if (activeTab === 'fire') return 150;
      return profile?.isPremium ? 3000 : 300
    }, [profile, activeTab]);

  const isOverLimit = !profile?.isPremium && characterCount > characterLimit;
  const isPostEmpty = characterCount === 0;
  const canPostToTribe = !!profile?.tribe;


  const handleSuccessfulSubmit = (message: string | null) => {
    if (!message) return;
    toast({
      title: 'Success!',
      description: message,
    });
    formRef.current?.reset();
    setShowPoll(false);
    setShowMediaInput(false);
    setCharacterCount(0);
    setPostToTribe(false);
    setIsAnnouncement(false);
    setContent('');
    setThreadPreview(null);
    setThreadMediaUrl('');
    onOpenChange(false); // Close dialog on success
  }

  useEffect(() => {
    handleSuccessfulSubmit(postState.message);
    if (postState.error) {
       toast({ title: 'Error', description: postState.error, variant: 'destructive' });
    }
  }, [postState]);

  useEffect(() => {
    handleSuccessfulSubmit(threadState.message);
    if (threadState.error) {
       toast({ title: 'Error', description: threadState.error, variant: 'destructive' });
    }
  }, [threadState]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setContent(e.target.value);
      setCharacterCount(e.target.value.length);
  }
  
  const generateThreadChunks = () => {
    const chunks = [];
    let remainingContent = content;
    while(remainingContent.length > 0) {
        let chunk = remainingContent.substring(0, characterLimit);
        if (remainingContent.length > characterLimit) {
            const lastSpace = chunk.lastIndexOf(' ');
            if (lastSpace > -1) {
                chunk = chunk.substring(0, lastSpace);
            }
        }
        chunks.push(chunk);
        remainingContent = remainingContent.substring(chunk.length).trim();
    }
    setThreadPreview(chunks);
  }


  const handleOpenChange = (open: boolean) => {
    if (!open) {
        // Reset state when closing
        formRef.current?.reset();
        setShowPoll(false);
        setShowMediaInput(false);
        setCharacterCount(0);
        setActiveTab('text');
        setPostToTribe(false);
        setIsAnnouncement(false);
        setContent('');
        setThreadPreview(null);
        setThreadMediaUrl('');
    }
    onOpenChange(open);
  }

  const renderRegularPostForm = () => (
    <form ref={formRef} action={postFormAction}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Create a New Post</DialogTitle>
        </DialogHeader>
        <div className="py-4">
            <input type="hidden" name="uid" value={user?.uid || ''} />
            <input type="hidden" name="type" value={activeTab} />
             {postToTribe && <input type="hidden" name="tribeId" value={profile?.tribe?.id || ''} />}
             {isAnnouncement && <input type="hidden" name="isAnnouncement" value="true" />}
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as PostType)} className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-4">
                    <TabsTrigger value="text"><Type className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Text</span></TabsTrigger>
                    <TabsTrigger value="statement"><Mic className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Statement</span></TabsTrigger>
                    <TabsTrigger value="blog"><FileText className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Blog</span></TabsTrigger>
                     <TabsTrigger value="fire"><Flame className="w-4 h-4 sm:mr-2"/><span className="hidden sm:inline">Fire</span></TabsTrigger>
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
                                onChange={handleContentChange}
                                value={content}
                            />
                            {showPoll && <PollCreator onCharacterChange={setCharacterCount} />}
                            {showMediaInput && (
                                <div className="space-y-2 pt-4">
                                    <Label htmlFor="mediaUrl">Image URL</Label>
                                    <Input id="mediaUrl" name="mediaUrl" placeholder="https://example.com/image.png" />
                                </div>
                            )}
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
                                onChange={handleContentChange}
                                value={content}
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
                     <TabsContent value="fire">
                        <div className="space-y-2">
                            <Label htmlFor="content-fire" className="sr-only">Fire Content</Label>
                            <Textarea 
                                id="content-fire" 
                                name="content" 
                                placeholder="Post a Fire... it will disappear in 24 hours." 
                                className="min-h-[150px] text-lg p-6 border-2 border-dashed border-primary/50" 
                                onChange={handleContentChange}
                                value={content}
                            />
                             <p className="text-xs text-muted-foreground">Video and image Fires coming soon.</p>
                        </div>
                    </TabsContent>
                </div>
            </Tabs>
             {isOverLimit && activeTab !== 'fire' && (
                <Card className="mt-4 border-destructive bg-destructive/10">
                    <CardContent className="p-4 text-center text-sm">
                        <p className="font-semibold text-destructive-foreground">You've exceeded the {characterLimit} character limit.</p>
                        <p className="text-muted-foreground mt-1">You can create a threaded post, or get 10x the limit with Premium.</p>
                        <div className="flex gap-4 justify-center mt-3">
                           <Button type="button" variant="outline" onClick={generateThreadChunks}>Create Thread</Button>
                            <Button type="button" onClick={() => setIsPremiumDialogOpen(true)}>
                                <Sparkles className="mr-2" />
                                Go Premium
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
            <div className="flex justify-between items-center mt-2">
                <div className="flex items-center gap-1">
                     {activeTab === 'text' && (
                       <>
                         <Button variant="ghost" size="icon" type="button" onClick={() => setShowPoll(!showPoll)}>
                             <Vote className={cn("h-5 w-5", showPoll && 'text-primary')}/>
                         </Button>
                         <Button variant="ghost" size="icon" type="button" onClick={() => setShowMediaInput(!showMediaInput)}>
                             <ImageIcon className={cn("h-5 w-5", showMediaInput && 'text-primary')}/>
                         </Button>
                       </>
                     )}
                </div>
                <p className={cn(
                    "text-xs text-muted-foreground text-right",
                     isOverLimit && "text-destructive font-bold"
                )}>
                    {characterCount}/{characterLimit}
                </p>
            </div>
             {canPostToTribe && activeTab !== 'fire' && (
                <div className="flex items-center space-x-2 mt-4 border-t pt-4">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <Label htmlFor="post-to-tribe" className="flex-1">Post to your tribe ({profile?.tribe?.name})</Label>
                    <Switch id="post-to-tribe" checked={postToTribe} onCheckedChange={setPostToTribe} />
                </div>
            )}
            {postToTribe && isTribeLeader && activeTab !== 'fire' && (
                 <div className="flex items-center space-x-2 mt-4 border-t pt-4">
                    <Megaphone className="h-5 w-5 text-muted-foreground" />
                    <Label htmlFor="is-announcement" className="flex-1">Make this an announcement</Label>
                    <Switch id="is-announcement" checked={isAnnouncement} onCheckedChange={setIsAnnouncement} />
                </div>
            )}
        </div>
        <DialogFooter className="mt-4">
            <Button variant="outline" type="button" onClick={() => handleOpenChange(false)}>Cancel</Button>
            <SubmitButton disabled={isOverLimit || isPostEmpty}>Create Post</SubmitButton>
        </DialogFooter>
      </form>
  );

  const renderThreadPreview = () => (
     <form ref={formRef} action={threadFormAction}>
         <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Review Your Thread</DialogTitle>
           <DialogDescription>
            Your post will be split into {threadPreview?.length} parts. You can add an image to the first part.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
             <input type="hidden" name="uid" value={user?.uid || ''} />
             <input type="hidden" name="type" value={activeTab} />
             <input type="hidden" name="content" value={content} />
             {postToTribe && <input type="hidden" name="tribeId" value={profile?.tribe?.id || ''} />}
             
             <div className="space-y-2">
                <Label htmlFor="thread-mediaUrl">Add Image to Thread (Optional)</Label>
                <Input id="thread-mediaUrl" name="mediaUrl" placeholder="https://example.com/image.png" value={threadMediaUrl} onChange={(e) => setThreadMediaUrl(e.target.value)} />
             </div>

             <ScrollArea className="max-h-60 w-full rounded-md border p-4">
                <div className="space-y-4">
                    {threadPreview?.map((chunk, index) => (
                        <div key={index} className="p-3 bg-secondary rounded-lg">
                            <p className="text-xs text-muted-foreground font-semibold mb-1">Post {index + 1} of {threadPreview.length}</p>
                            {index === 0 && threadMediaUrl && (
                                <div className="relative w-full aspect-video rounded-md overflow-hidden border border-border my-2">
                                    <img src={threadMediaUrl} alt="Thread media preview" className="object-cover w-full h-full" />
                                </div>
                            )}
                            <p className="text-sm">{chunk}</p>
                        </div>
                    ))}
                </div>
             </ScrollArea>
        </div>
        <DialogFooter className="mt-4">
            <Button variant="outline" type="button" onClick={() => setThreadPreview(null)}>Back to Edit</Button>
            <SubmitButton disabled={isPostEmpty}>Post Thread</SubmitButton>
        </DialogFooter>
     </form>
  )

  return (
    <>
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        {threadPreview ? renderThreadPreview() : renderRegularPostForm()}
      </DialogContent>
    </Dialog>
    <PremiumSubscribeDialog isOpen={isPremiumDialogOpen} onOpenChange={setIsPremiumDialogOpen} />
    </>
  );
}

    