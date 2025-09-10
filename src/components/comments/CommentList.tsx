

import type { Comment as CommentType } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Gift, Sparkles, MessageSquare, Heart, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '../ui/button';
import { useState, useActionState, useEffect } from 'react';
import { useUser } from '@/hooks/use-user';
import { handleToggleLike } from '@/app/actions';
import CommentForm from './CommentForm';
import VaultReplyDialog from '../vault/VaultReplyDialog';

interface CommentListProps {
  comments: CommentType[];
  postId: string;
}

// Function to nest comments
const nestComments = (commentList: CommentType[]) => {
  const commentMap: { [key: string]: CommentType & { children: CommentType[] } } = {};

  // Initialize each comment with a children array
  commentList.forEach(comment => {
    commentMap[comment.id] = { ...comment, children: [] };
  });

  const nestedComments: (CommentType & { children: CommentType[] })[] = [];
  commentList.forEach(comment => {
    if (comment.parentId && commentMap[comment.parentId]) {
      // It's a reply, add it to the parent's children array
      commentMap[comment.parentId].children.push(commentMap[comment.id]);
    } else {
      // It's a top-level comment
      nestedComments.push(commentMap[comment.id]);
    }
  });

  return nestedComments;
};


export default function CommentList({ comments, postId }: CommentListProps) {
  const nestedComments = nestComments(comments);

  if (comments.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No comments yet. Be the first to start the conversation!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {nestedComments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} postId={postId} />
      ))}
    </div>
  );
}

function LikeButton({ initialLikeCount, isLiked, pending }: { initialLikeCount: number, isLiked: boolean, pending: boolean }) {
    return (
        <Button variant="ghost" size="icon" type="submit" disabled={pending} className={cn("flex items-center gap-1 text-muted-foreground hover:text-destructive h-auto p-1", isLiked && "text-destructive")}>
            <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
            <span className="text-xs">{initialLikeCount}</span>
        </Button>
    )
}

function CommentItem({ comment, postId }: { comment: CommentType & { children?: CommentType[] }, postId: string }) {
  const { toast } = useToast();
  const { user } = useUser();
  const isPremium = comment.author.isPremium; // Placeholder for Elder role
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [isVaultReplyOpen, setIsVaultReplyOpen] = useState(false);

  // --- Optimistic Like State ---
  const [optimisticLiked, setOptimisticLiked] = useState(comment.likes?.includes(user?.uid || '') || false);
  const [optimisticLikeCount, setOptimisticLikeCount] = useState(comment.likeCount || 0);

  const [likeState, likeAction] = useActionState(handleToggleLike, { error: null });

  useEffect(() => {
    if (likeState.error) {
      toast({ title: "Error", description: "Failed to like comment.", variant: 'destructive' });
      // Revert optimistic state
      setOptimisticLiked(prev => !prev);
      setOptimisticLikeCount(prev => optimisticLiked ? prev + 1 : prev - 1);
    }
  }, [likeState.error, toast, optimisticLiked]);

  const handleLikeSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (!user) {
        toast({title: "Login Required", description: "You must be logged in to like a comment.", variant: "destructive"});
        e.preventDefault();
        return;
    }
    // Optimistic update
    setOptimisticLiked(prev => !prev);
    setOptimisticLikeCount(prev => optimisticLiked ? prev - 1 : prev + 1);

    const formData = new FormData(e.currentTarget);
    likeAction(formData);
  };


  const createdAtDate = comment.createdAt && 'seconds' in comment.createdAt 
    ? new Date(comment.createdAt.seconds * 1000) 
    : new Date();
  const timeAgo = formatDistanceToNow(createdAtDate, { addSuffix: true });

  const handleGiftComment = () => {
    toast({
      title: "Backend Required",
      description: "Gifting on comments requires backend integration.",
      variant: 'destructive',
    });
  };
  
  const handleVaultReply = (mediaUrl: string) => {
    toast({
      title: "Feature in progress!",
      description: `Replying with ${mediaUrl}. Final implementation requires backend changes.`,
    });
  }

  return (
    <>
    <div className="flex flex-col gap-2">
        <div className="flex items-start gap-3">
        <Link href={`/profile/${comment.author.username}`}>
            <Avatar className={cn(
            "h-10 w-10 border-2 transition-colors hover:border-primary",
            isPremium ? "border-primary" : "border-transparent"
            )}>
            <AvatarImage src={comment.author.photoURL} alt={comment.author.displayName} data-ai-hint="profile picture" />
            <AvatarFallback>{comment.author.displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
        </Link>
        <Card className={cn(
            "flex-1",
            isPremium ? "bg-primary/5 border-primary/20 shadow-neon-primary shadow-sm" : "bg-secondary/50"
        )}>
            <CardContent className="p-3">
            <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                    <Link href={`/profile/${comment.author.username}`}>
                    <p className="font-semibold text-sm text-foreground hover:underline">
                        {comment.author.displayName}
                    </p>
                    </Link>
                    {isPremium && (
                        <div className="flex items-center gap-1 text-xs text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full">
                            <Sparkles className="h-3 w-3" />
                            <span>Elder</span>
                        </div>
                    )}
                </div>
                <p className="text-xs text-muted-foreground">{timeAgo}</p>
            </div>
            <p className="text-foreground/90 text-sm">{comment.content}</p>
            <div className="flex items-center justify-end mt-2 text-xs text-muted-foreground gap-2">
                 <Button variant="ghost" size="icon" onClick={() => setIsVaultReplyOpen(true)} className="flex items-center gap-1 h-auto p-1 hover:text-primary">
                    <ImageIcon className="h-4 w-4" />
                </Button>
                <form onSubmit={handleLikeSubmit}>
                    <input type="hidden" name="postId" value={postId} />
                    <input type="hidden" name="commentId" value={comment.id} />
                    <input type="hidden" name="userId" value={user?.uid || ''} />
                    <LikeButton initialLikeCount={optimisticLikeCount} isLiked={optimisticLiked} pending={false}/>
                </form>
                 <Button variant="ghost" size="icon" onClick={() => setShowReplyForm(!showReplyForm)} className="flex items-center gap-1 h-auto p-1 hover:text-primary">
                    <MessageSquare className="h-4 w-4" />
                    <span className="text-xs">Reply</span>
                </Button>
                <Button variant="ghost" size="icon" onClick={handleGiftComment} className="flex items-center gap-1 h-auto p-1 hover:text-primary">
                    <Gift className="h-4 w-4" />
                    <span className="text-xs">Gift</span>
                </Button>
                </div>
            </CardContent>
        </Card>
        </div>
        {showReplyForm && (
            <div className="pl-8">
                <CommentForm 
                    postId={postId}
                    parentId={comment.id}
                    onCommentPosted={() => setShowReplyForm(false)}
                    showAvatar={false}
                    autoFocus={true}
                />
            </div>
        )}
        {comment.children && comment.children.length > 0 && (
            <div className="pl-8 space-y-4 border-l-2 border-border/50 ml-5">
                {comment.children.map(child => (
                    <CommentItem key={child.id} comment={child} postId={postId} />
                ))}
            </div>
        )}
    </div>
    <VaultReplyDialog 
        isOpen={isVaultReplyOpen}
        onOpenChange={setIsVaultReplyOpen}
        onSelectMedia={handleVaultReply}
    />
    </>
  );
}

    
