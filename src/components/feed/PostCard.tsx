
import Image from 'next/image';
import type { Post } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, Gift, MessageCircle, Share2, Sparkles, Link2, Vote } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';
import { Progress } from '../ui/progress';


interface PostCardProps {
  post: Post;
  onGift: (post: Post) => void;
  isClickable?: boolean;
}

export default function PostCard({ post, onGift, isClickable = true }: PostCardProps) {
    const router = useRouter();
    const { toast } = useToast();

  if (!post || !post.author) {
    return null;
  }
  
  // Convert Firestore Timestamp to Date if necessary
  const createdAtDate = post.createdAt && 'seconds' in post.createdAt 
    ? new Date(post.createdAt.seconds * 1000) 
    : new Date();
  const timeAgo = formatDistanceToNow(createdAtDate, { addSuffix: true });


  const isPremium = post.author.isPremium;

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Prevent navigation if a button or link inside the card was clicked
    if ((e.target as HTMLElement).closest('button, a, input, label')) {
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

  const handleAction = (feature: string) => {
    toast({
        title: "Backend Required",
        description: `The '${feature}' feature requires backend integration.`,
        variant: "destructive",
    });
  }
  
  const AuthorInfo = () => (
    <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
            <Avatar className={cn(
              "h-12 w-12 border-2",
               isPremium ? "border-primary" : "border-transparent"
            )}>
              <AvatarImage src={post.author.photoURL} alt={post.author.displayName} data-ai-hint="profile picture" />
              <AvatarFallback>{post.author.displayName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
                <div className="flex items-center gap-2">
                  <div className="text-lg font-semibold text-primary">{post.author.displayName}</div>
                  {isPremium && <Sparkles className="h-4 w-4 text-primary" />}
                </div>
                <div className="text-sm text-muted-foreground">@{post.author.username}</div>
            </div>
        </div>
        <div className="text-sm text-muted-foreground">{timeAgo}</div>
      </div>
  );

  const PollContent = () => {
    const totalVotes = (post.pollOptions || []).reduce((acc, option) => acc + (option.votes || 0), 0);
    
    return (
        <div className="space-y-4 mt-4">
            <h3 className="font-semibold text-lg">{post.content}</h3>
             <RadioGroup defaultValue={post.pollOptions?.[0].option} className="space-y-2">
                {post.pollOptions?.map((option, index) => {
                    const percentage = totalVotes > 0 ? ((option.votes || 0) / totalVotes) * 100 : 0;
                    return (
                        <div key={index} className="space-y-2">
                             <div className="flex items-center justify-between text-sm">
                                <Label htmlFor={`poll-option-${index}`} className="font-medium">{option.option}</Label>
                                <span className="text-muted-foreground">{percentage.toFixed(0)}% ({option.votes || 0})</span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                        </div>
                    )
                })}
            </RadioGroup>
            <p className="text-xs text-muted-foreground">{totalVotes} votes</p>
        </div>
    )
  }

  const LinkContent = () => {
    if (!post.linkUrl) return null;
    
    // Basic domain extraction
    const domain = new URL(post.linkUrl).hostname;

    return (
        <div className="space-y-4 mt-4">
            {post.content && <p className="text-base leading-relaxed whitespace-pre-wrap">{post.content}</p>}
            <a href={post.linkUrl} target="_blank" rel="noopener noreferrer" className="block border rounded-lg p-4 hover:bg-secondary transition-colors">
                <div className="flex items-center gap-3">
                    <Link2 className="h-8 w-8 text-primary" />
                    <div>
                        <p className="text-sm text-muted-foreground">{domain}</p>
                        <p className="font-semibold text-foreground truncate">{post.linkUrl}</p>
                    </div>
                </div>
            </a>
        </div>
    )
  }


  const renderContent = () => {
    switch (post.type) {
      case 'statement':
        return (
          <div className="my-6 p-8 bg-primary/10 rounded-lg">
            <p className="text-2xl md:text-3xl font-bold text-center text-primary leading-tight">
              "{post.content}"
            </p>
          </div>
        );
      case 'blog':
        return (
          <div className="post-content space-y-4 mt-4">
            <h2 className="text-2xl md:text-3xl font-bold font-headline text-foreground">{post.title}</h2>
            <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {post.content}
            </div>
          </div>
        );
       case 'poll':
        return <PollContent />;
      case 'link':
        return <LinkContent />;
      case 'text':
      default:
        return (
          <div className="post-content space-y-4">
            <p className="text-base leading-relaxed whitespace-pre-wrap">{post.content}</p>
            {post.mediaUrl && (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden border-2 border-accent shadow-neon-accent">
                    <Image
                        src={post.mediaUrl}
                        alt="Post media"
                        fill
                        className="object-cover"
                        data-ai-hint={post['data-ai-hint']}
                    />
                </div>
            )}
          </div>
        );
    }
  };


  return (
    <div 
        onClick={handleCardClick}
        className={cn(
            "bg-card rounded-2xl shadow-xl overflow-hidden p-6 transition-transform transform border",
            isPremium ? "border-primary/20" : "border-border",
            isClickable && "cursor-pointer hover:scale-[1.01] duration-300"
        )}
    >
      <AuthorInfo />

      {renderContent()}

      <div className="mt-6 flex justify-around items-center text-sm font-medium">
          <Button variant="ghost" onClick={() => handleAction('Like')} className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition duration-200">
              <Heart className="w-5 h-5" />
              <span>{post.likeCount || 0}</span>
          </Button>
           <Button variant="ghost" onClick={handleCommentClick} className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition duration-200">
              <MessageCircle className="w-5 h-5" />
              <span>{post.commentCount || 0}</span>
          </Button>
           <Button variant="ghost" onClick={() => handleAction('Share')} className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition duration-200">
              <Share2 className="w-5 h-5" />
              <span>Share</span>
          </Button>
          <Button onClick={(e) => { e.stopPropagation(); onGift(post); }} className="bg-primary text-primary-foreground px-4 py-2 rounded-full font-bold hover:opacity-90 transition duration-200 shadow-neon-primary">
              <Gift className="w-4 h-4 mr-2" />
              <span>Gift</span>
          </Button>
      </div>
    </div>
  );
}
