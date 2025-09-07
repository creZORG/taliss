import Image from 'next/image';
import type { Post } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Gift, MessageCircle, Heart } from 'lucide-react';

interface PostCardProps {
  post: Post;
  onGift: (post: Post) => void;
}

export default function PostCard({ post, onGift }: PostCardProps) {
  // Defensive check to ensure post and author exist before rendering
  if (!post || !post.author) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={post.author.profilePicUrl} alt={post.author.displayName} data-ai-hint="profile picture" />
            <AvatarFallback>{post.author.displayName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold">{post.author.displayName}</p>
            <p className="text-sm text-muted-foreground">@{post.author.username} · {post.createdAt}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p>{post.content}</p>
        {post.mediaUrl && (
          <div className="overflow-hidden rounded-lg border">
            <Image
              src={post.mediaUrl}
              alt="Post media"
              width={600}
              height={400}
              className="aspect-video w-full object-cover"
              data-ai-hint={post['data-ai-hint']}
            />
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between border-t px-6 py-3">
        <div className="flex gap-4 text-muted-foreground">
            <Button variant="ghost" size="sm" className="flex items-center gap-2">
                <Heart className="h-5 w-5" /> 
                <span className="hidden sm:inline">Like</span>
            </Button>
            <Button variant="ghost" size="sm" className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                <span className="hidden sm:inline">Comment</span>
            </Button>
        </div>
        <Button onClick={() => onGift(post)} className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Gift className="mr-2 h-5 w-5" />
          Send Gift
        </Button>
      </CardFooter>
    </Card>
  );
}
