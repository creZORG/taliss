
import type { Comment as CommentType } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Check, Gift, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';


interface CommentListProps {
  comments: CommentType[];
}

export default function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No comments yet. Be the first to start the conversation!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} />
      ))}
    </div>
  );
}

function CommentItem({ comment }: { comment: CommentType }) {
  const { toast } = useToast();
  const isPremium = comment.author.isPremium;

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

  return (
    <div className="flex items-start gap-4">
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
        isPremium ? "bg-primary/10 border-primary/50" : "bg-secondary/50"
      )}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
             <div className="flex items-center gap-2">
                <Link href={`/profile/${comment.author.username}`}>
                  <p className="font-semibold text-foreground hover:underline">
                      {comment.author.displayName}
                  </p>
                </Link>
                 {isPremium && (
                    <div className="flex items-center gap-1 text-xs text-primary font-bold bg-primary/10 px-2 py-0.5 rounded-full">
                        <Sparkles className="h-3 w-3" />
                        <span>Premium</span>
                    </div>
                )}
             </div>
            <p className="text-xs text-muted-foreground">{timeAgo}</p>
          </div>
          <p className="text-foreground/90">{comment.content}</p>
           <div className="flex items-center justify-end mt-2">
                <button 
                  onClick={handleGiftComment}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                    <Gift className="h-3 w-3" />
                    <span>Gift</span>
                </button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
