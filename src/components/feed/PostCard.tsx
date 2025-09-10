

import Image from 'next/image';
import type { Post } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, Gift, MessageCircle, Share2, Sparkles, Link2, MoreHorizontal, Loader2, Bookmark, Pin, Archive, Radio, Vote, Megaphone, BookmarkPlus, Image as ImageIcon, Frown, Flag } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { Progress } from '../ui/progress';
import { Label } from '../ui/label';
import { useUser } from '@/hooks/use-user';
import { useActionState, useEffect, useState, useTransition } from 'react';
import { handleArchivePost, handleToggleLike, handleToggleBookmark } from '@/app/actions';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ICONS } from '@/lib/tribe-service';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import SaveToVaultDialog from '../vault/SaveToVaultDialog';


interface PostCardProps {
  post: Post;
  onGift: (post: Post) => void;
  isClickable?: boolean;
}

function LikeButton({ initialLikeCount, isLiked, pending }: { initialLikeCount: number, isLiked: boolean, pending: boolean }) {
    return (
        <Button variant="ghost" size="sm" type="submit" disabled={pending} className={cn("flex items-center space-x-2 text-muted-foreground hover:text-destructive transition duration-200", isLiked && "text-destructive")}>
            {pending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Heart className={cn("w-5 h-5", isLiked && "fill-current")} />}
            <span>{initialLikeCount}</span>
        </Button>
    )
}

function BookmarkButton({ isBookmarked }: { isBookmarked: boolean }) {
    const { pending } = useFormStatus();

    return (
        <Button variant="ghost" size="sm" type="submit" disabled={pending} className={cn("flex items-center space-x-2 text-muted-foreground hover:text-primary transition duration-200", isBookmarked && "text-primary")}>
            {pending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Bookmark className={cn("w-5 h-5", isBookmarked && "fill-current")} />}
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
        </Button>
    )
}

function SaveToVaultButton({ isSaved, onClick }: { isSaved: boolean, onClick: () => void }) {
    const { pending } = useFormStatus();
     return (
        <Button variant="ghost" size="icon" type="button" onClick={onClick} disabled={pending} className="absolute top-2 right-2 bg-black/50 text-white hover:bg-black/70 hover:text-primary z-10 h-8 w-8">
            {pending ? <Loader2 className="animate-spin" /> : (isSaved ? <BookmarkPlus className="text-primary fill-primary" /> : <BookmarkPlus />)}
            <span className="sr-only">Save to Vault</span>
        </Button>
    )
}


function PollContent({ post }: { post: Post }) {
    const { user } = useUser();
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [voted, setVoted] = useState<boolean>(false);
    const { toast } = useToast();

    // Check if user has already voted
    useEffect(() => {
        if (!user || !post.pollOptions) return;
        for (const option of post.pollOptions) {
            if (option.voters?.includes(user.uid)) {
                setSelectedOption(option.option);
                setVoted(true);
                break;
            }
        }
    }, [user, post.pollOptions]);
    
    if (!post.pollOptions) return null;
    
    const handleVote = () => {
        if(!selectedOption) {
            toast({ title: "Please select an option to vote.", variant: 'destructive' });
            return;
        }
        // In a real app, this would be a server action to update Firestore
        toast({ title: "Vote Submitted!", description: "Thank you for participating." });
        setVoted(true);
    };

    const totalVotes = post.pollOptions.reduce((acc, option) => acc + (option.votes || 0), 0) + (voted && !selectedOption ? 1 : 0);

    return (
        <div className="space-y-3 mt-4 border-t pt-4">
            {voted ? (
                 <div className="space-y-3">
                    {post.pollOptions.map((option, index) => {
                        const votes = option.votes || 0;
                        const isSelected = option.option === selectedOption;
                        const finalVotes = isSelected ? votes + 1 : votes;
                        const percentage = totalVotes > 0 ? (finalVotes / totalVotes) * 100 : 0;
                        return (
                            <div key={index} className="space-y-1">
                                 <div className="flex items-center justify-between text-sm">
                                    <p className={cn("font-medium", isSelected && "text-primary")}>{option.option}</p>
                                    <span className="text-muted-foreground">{percentage.toFixed(0)}%</span>
                                </div>
                                <Progress value={percentage} className="h-2" />
                            </div>
                        )
                    })}
                </div>
            ) : (
                <RadioGroup value={selectedOption || undefined} onValueChange={setSelectedOption}>
                    {post.pollOptions.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2 p-2 rounded-md hover:bg-secondary">
                             <RadioGroupItem value={option.option} id={`poll-${post.id}-${index}`} />
                            <Label htmlFor={`poll-${post.id}-${index}`} className="flex-1 cursor-pointer">{option.option}</Label>
                        </div>
                    ))}
                </RadioGroup>
            )}
             <div className="flex items-center justify-between text-xs text-muted-foreground mt-2">
                <span>{totalVotes} votes</span>
                {!voted && <Button size="sm" onClick={handleVote}>Vote</Button>}
            </div>
        </div>
    )
  }


export default function PostCard({ post, onGift, isClickable = true }: PostCardProps) {
    const router = useRouter();
    const { toast } = useToast();
    const { user, profile } = useUser();
    
    // States for actions
    const [likeState, likeAction] = useActionState(handleToggleLike, { error: null });
    const [archiveState, archiveAction] = useActionState(handleArchivePost, { message: null, error: null });
    const [bookmarkState, bookmarkAction] = useActionState(handleToggleBookmark, { error: null, message: undefined });

    const [isLikingPending, startLikeTransition] = useTransition();
    const [isBookmarkingPending, startBookmarkTransition] = useTransition();
    
    const [isVaultOpen, setIsVaultOpen] = useState(false);
    const [vaultMedia, setVaultMedia] = useState<{ url: string, type: 'image' | 'video' } | null>(null);

    if (!post || !post.author) {
        return null;
    }

    // --- Optimistic UI States ---
    const [optimisticLiked, setOptimisticLiked] = useState(post.likes?.includes(user?.uid || '') || false);
    const [optimisticLikeCount, setOptimisticLikeCount] = useState(post.likeCount || 0);
    const [optimisticBookmarked, setOptimisticBookmarked] = useState(profile?.bookmarks?.includes(post.id) || false);


    // Re-sync with post props if they change
    useEffect(() => {
        setOptimisticLiked(post.likes?.includes(user?.uid || '') || false);
        setOptimisticLikeCount(post.likeCount || 0);
        setOptimisticBookmarked(profile?.bookmarks?.includes(post.id) || false);
    }, [post.likes, post.likeCount, user?.uid, profile?.bookmarks, post.id]);
    
    // --- Like Action Effects ---
    useEffect(() => {
        if (likeState.error) {
            toast({ title: "Error", description: "Failed to update like.", variant: 'destructive' });
            setOptimisticLiked(prev => !prev);
            setOptimisticLikeCount(prev => optimisticLiked ? prev + 1 : prev - 1);
        }
    }, [likeState.error, toast, optimisticLiked]);

    // --- Archive Action Effects ---
     useEffect(() => {
        if (archiveState.message) toast({ title: 'Success', description: archiveState.message });
        if (archiveState.error) toast({ title: 'Error', description: archiveState.error, variant: 'destructive' });
    }, [archiveState, toast]);

    // --- Bookmark Action Effects ---
    useEffect(() => {
        if (bookmarkState.message) toast({ description: bookmarkState.message });
        if (bookmarkState.error) {
            toast({ title: 'Error', description: bookmarkState.error, variant: 'destructive' });
            setOptimisticBookmarked(prev => !prev);
        }
    }, [bookmarkState, toast]);

    // --- Form Submit Handlers ---
    const handleLikeSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user) {
            toast({title: "Login Required", description: "You must be logged in to like a post.", variant: "destructive"});
            return;
        }
        startLikeTransition(() => {
            setOptimisticLiked(prev => !prev);
            setOptimisticLikeCount(prev => optimisticLiked ? prev - 1 : prev + 1);
            const formData = new FormData(e.currentTarget);
            likeAction(formData);
        });
    };

     const handleBookmarkSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user) {
            toast({title: "Login Required", description: "You must be logged in to bookmark a post.", variant: "destructive"});
            return;
        }
        startBookmarkTransition(() => {
            setOptimisticBookmarked(prev => !prev);
            const formData = new FormData(e.currentTarget);
            bookmarkAction(formData);
        });
    };
  
    const createdAtDate = post.createdAt && 'seconds' in post.createdAt 
        ? new Date(post.createdAt.seconds * 1000) 
        : new Date();
    const timeAgo = formatDistanceToNow(createdAtDate, { addSuffix: true });


    const isPremium = post.author.isPremium;

    const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if ((e.target as HTMLElement).closest('button, a, input, label, [data-ignore-card-click]')) {
        return;
        }
        if (isClickable) {
            router.push(`/post/${post.id}`);
        }
    };
  
    const handleCommentClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        router.push(`/post/${post.id}`);
    }

    const userRoleInTribe = post.tribeId ? profile?.tribe?.roles?.[user?.uid ?? ''] : undefined;
    const canModerate = userRoleInTribe === 'leader' || userRoleInTribe === 'elder';
    
    const openVaultDialog = (url: string, type: 'image' | 'video') => {
        setVaultMedia({ url, type });
        setIsVaultOpen(true);
    };

  const handleNotInterested = () => {
    toast({
        title: 'Feedback Received',
        description: "Thanks! We'll show you less content like this.",
    });
  };

  const handleReport = () => {
      toast({
          title: 'Post Reported',
          description: "Thank you for your report. Our team will review this post.",
          variant: 'destructive'
      });
  };

  const TotemBadge = () => {
    if (!post.tribe || !post.tribe.icon) return null;
    const TotemIcon = ICONS[post.tribe.icon] || null;
    if (!TotemIcon) return null;
    
    return (
        <div data-ignore-card-click className="absolute top-2 right-2 bg-card/50 backdrop-blur-sm p-1.5 rounded-full border border-border">
            <TotemIcon className="w-4 h-4 text-primary" />
        </div>
    )
  }
  
  const AuthorInfo = () => (
    <div className="flex items-center justify-between mb-3">
        <Link href={`/profile/${post.author.username}`} className="flex items-center gap-3 group/author">
            <Avatar className={cn(
              "h-10 w-10 border-2",
               isPremium ? "border-primary" : "border-transparent"
            )}>
              <AvatarImage src={post.author.photoURL} alt={post.author.displayName} data-ai-hint="profile picture" />
              <AvatarFallback>{post.author.displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
                <div className="flex items-center gap-2">
                  <div className="text-base font-semibold text-primary group-hover/author:underline">{post.author.displayName}</div>
                  {isPremium && <Sparkles className="h-4 w-4 text-primary" />}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>@{post.author.username}</span>
                    {post.tribe && (
                         <>
                         <span>&bull;</span>
                         <Link href={`/tribes/${post.tribe.id}`} className="hover:underline">
                            <span>{post.tribe.name}</span>
                         </Link>
                         </>
                    )}
                </div>
            </div>
        </Link>
        <div className="flex items-center gap-2">
            <p className="text-xs text-muted-foreground">{timeAgo}</p>
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7" data-ignore-card-click>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {canModerate && (
                        <>
                            {!post.isArchived && (
                                <DropdownMenuItem asChild>
                                     <form action={archiveAction}>
                                        <input type="hidden" name="postId" value={post.id} />
                                        <input type="hidden" name="tribeId" value={post.tribeId} />
                                        <button type="submit" className="w-full text-left flex items-center">
                                            <Archive className="mr-2 h-4 w-4" />
                                            Archive Post
                                        </button>
                                    </form>
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuItem>
                               <Pin className="mr-2 h-4 w-4" />
                               {post.isPinned ? 'Unpin Post' : 'Pin Post'}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                        </>
                    )}
                    <DropdownMenuItem onClick={handleNotInterested}>
                        <Frown className="mr-2 h-4 w-4" />
                        Not Interested
                    </DropdownMenuItem>
                     <DropdownMenuItem onClick={handleReport} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                        <Flag className="mr-2 h-4 w-4" />
                        Report Post
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>
  );

  const LinkContent = () => {
    if (!post.linkUrl) return null;
    
    let domain = 'link';
    try {
        domain = new URL(post.linkUrl).hostname;
    } catch (e) {
        // ignore invalid url
    }


    return (
        <a href={post.linkUrl} target="_blank" rel="noopener noreferrer" className="block border rounded-lg p-3 hover:bg-secondary transition-colors mt-3">
            <div className="flex items-center gap-3">
                <Link2 className="h-6 w-6 text-primary" />
                <div>
                    <p className="text-xs text-muted-foreground">{domain}</p>
                    <p className="font-semibold text-sm text-foreground truncate">{post.linkUrl}</p>
                </div>
            </div>
        </a>
    )
  }

    const GiftDisplay = () => {
        const giftIcons = post.giftsReceived?.slice(0, 5).map(g => g.icon) || ['🎁', '❤️', '🚀'];
        if (!post.giftsReceived || post.giftsReceived.length === 0) return null;

        return (
            <div className="mt-3 flex items-center gap-2">
                 <div className="flex -space-x-2">
                    {giftIcons.map((icon, index) => (
                        <div key={index} className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-sm border-2 border-background">
                            {icon}
                        </div>
                    ))}
                </div>
                <p className="text-xs text-muted-foreground">
                    Gifted by <span className="font-semibold text-foreground">User</span> and {post.giftsReceived.length - 1} others.
                </p>
            </div>
        )
    }

  const AnnouncementBadge = () => {
    if (!post.isAnnouncement) return null;
    return (
        <div className="flex items-center gap-2 text-xs font-bold text-accent bg-accent/10 p-2 rounded-md mb-3">
            <Megaphone className="h-4 w-4" />
            <span>TRIBE ANNOUNCEMENT</span>
        </div>
    )
  }

  const renderContent = () => {
    const commonContent = (
      <>
        {post.type === 'text' && post.linkUrl && <LinkContent />}
        {post.type === 'text' && post.mediaUrl && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border mt-3">
            <Image
              src={post.mediaUrl}
              alt="Post media"
              fill
              className="object-cover"
              data-ai-hint={post['data-ai-hint']}
            />
             <SaveToVaultButton isSaved={false} onClick={() => openVaultDialog(post.mediaUrl!, 'image')} />
          </div>
        )}
        {post.type === 'video' && post.mediaUrl && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border mt-3">
            <video src={post.mediaUrl} controls className="w-full h-full object-cover" />
             <SaveToVaultButton isSaved={false} onClick={() => openVaultDialog(post.mediaUrl!, 'video')} />
          </div>
        )}
      </>
    );

    switch (post.type) {
      case 'statement':
        return (
          <div className="my-4 p-6 bg-primary/10 rounded-lg">
            <p className="text-xl md:text-2xl font-bold text-center text-primary leading-tight">
              "{post.content}"
            </p>
          </div>
        );
      case 'blog':
        return (
          <div className="post-content space-y-3 mt-3">
            <h2 className="text-xl md:text-2xl font-bold font-headline text-foreground">{post.title}</h2>
            <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {post.content}
            </div>
          </div>
        );
      case 'poll':
      case 'text':
      default:
        return (
          <div className="post-content space-y-2 text-sm">
            {post.content && <p className="leading-relaxed whitespace-pre-wrap">{post.content}</p>}
            {commonContent}
            {post.type === 'poll' && <PollContent post={post} />}
          </div>
        );
    }
  };
  
    const ThreadIndicator = () => {
        if (!post.threadId) return null;
        return (
            <Link href={`/post/${post.id}`}>
                <div className="text-sm text-primary hover:underline mt-2">
                    Part {post.threadPostNumber} of a {post.threadTotalPosts}-part thread. View full thread.
                </div>
            </Link>
        )
    }


  return (
    <>
    <div 
        onClick={handleCardClick}
        className={cn(
            "bg-card rounded-2xl shadow-lg overflow-hidden p-4 transition-transform transform border relative",
            post.isPinned ? "border-primary shadow-neon-primary" : (isPremium ? "border-primary/20" : "border-border"),
            isClickable && "cursor-pointer hover:bg-accent/20 duration-300"
        )}
    >
      <div className="absolute top-2 right-2 flex items-center gap-2 z-10" data-ignore-card-click>
        <TotemBadge />
      </div>
      <AuthorInfo />
      
      <AnnouncementBadge />

      {renderContent()}

      <ThreadIndicator />
      
       <GiftDisplay />

      <div className="mt-3 -ml-2 flex justify-start items-center text-sm font-medium">
          <form onSubmit={handleLikeSubmit}>
              <input type="hidden" name="postId" value={post.id} />
              <input type="hidden" name="userId" value={user?.uid || ''} />
              <LikeButton initialLikeCount={optimisticLikeCount} isLiked={optimisticLiked} pending={isLikingPending}/>
          </form>
           <Button variant="ghost" size="sm" onClick={handleCommentClick} className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition duration-200">
              <MessageCircle className="w-5 h-5" />
              <span>{post.commentCount || 0}</span>
          </Button>
            <form onSubmit={handleBookmarkSubmit}>
                <input type="hidden" name="postId" value={post.id} />
                <input type="hidden" name="userId" value={user?.uid || ''} />
                <BookmarkButton isBookmarked={optimisticBookmarked} />
            </form>
            <Button variant="ghost" size="icon" disabled className="text-muted-foreground opacity-50 cursor-not-allowed h-auto p-1">
                <ImageIcon className="h-5 w-5" />
            </Button>
           <Button variant="ghost" size="sm" onClick={() => toast({ title: "Coming soon!"})} className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition duration-200">
              <Share2 className="w-5 h-5" />
              <span>Share</span>
          </Button>
          <div className="flex-grow" />
          <Button size="sm" onClick={(e) => { e.stopPropagation(); onGift(post); }} className="bg-primary text-primary-foreground px-3 py-1 rounded-full font-bold hover:opacity-90 transition duration-200 shadow-neon-primary h-auto">
              <Gift className="w-4 h-4 mr-2" />
              <span>Gift</span>
          </Button>
      </div>
    </div>
     {vaultMedia && (
        <SaveToVaultDialog
            isOpen={isVaultOpen}
            onOpenChange={setIsVaultOpen}
            mediaUrl={vaultMedia.url}
            mediaType={vaultMedia.type}
        />
     )}
    </>
  );
}
