
import Image from 'next/image';
import type { Post } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, Gift } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import Link from 'next/link';


interface PostCardProps {
  post: Post;
  onGift: (post: Post) => void;
  isClickable?: boolean;
}

export default function PostCard({ post, onGift, isClickable = true }: PostCardProps) {
    const router = useRouter();

  if (!post || !post.author) {
    return null;
  }

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Prevent navigation when clicking on a button or link inside the card
    if ((e.target as HTMLElement).closest('button, a')) {
      return;
    }
    if (isClickable) {
        router.push(`/post/${post.id}`);
    }
  };
  
  const AuthorInfo = () => (
    <div className="flex items-center mb-4">
        <div className="flex-shrink-0 h-12 w-12 rounded-full bg-gray-700 overflow-hidden border-2 border-primary shadow-neon-primary">
            <Avatar className="h-full w-full">
              <AvatarImage src={post.author.profilePicUrl} alt={post.author.displayName} data-ai-hint="profile picture" />
              <AvatarFallback>{post.author.displayName.charAt(0)}</AvatarFallback>
            </Avatar>
        </div>
        <div className="ml-4">
            <div className="text-lg font-semibold text-primary">{post.author.displayName}</div>
            <div className="text-sm text-muted-foreground">@{post.author.username}</div>
        </div>
      </div>
  )

  return (
    <div 
        onClick={handleCardClick}
        className={cn(
            "bg-card rounded-2xl shadow-xl overflow-hidden p-6 transition-transform transform border border-border",
            isClickable && "cursor-pointer hover:scale-[1.01] duration-300"
        )}
    >
      {isClickable ? (
        <Link href={`/profile/${post.author.username}`} className="hover:opacity-80 transition-opacity">
            <AuthorInfo />
        </Link>
      ) : (
        <AuthorInfo />
      )}

      <div className="post-content space-y-4">
        <p className="text-base leading-relaxed">{post.content}</p>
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
      <div className="mt-6 flex justify-between items-center text-sm font-medium">
          <Button variant="ghost" className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition duration-200">
              <Heart className="w-5 h-5" />
              <span>12.5K Likes</span>
          </Button>
          <Button onClick={() => onGift(post)} className="bg-gradient-to-r from-[hsl(var(--primary-gradient-from))] to-[hsl(var(--primary-gradient-to))] text-primary-foreground px-4 py-2 rounded-full font-bold hover:opacity-90 transition duration-200 shadow-neon-primary">
              <Gift className="w-4 h-4 mr-2" />
              <span>Gift Now</span>
          </Button>
      </div>
    </div>
  );
}
