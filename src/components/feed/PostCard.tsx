import Image from 'next/image';
import type { Post } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

interface PostCardProps {
  post: Post;
  onGift: (post: Post) => void;
}

export default function PostCard({ post, onGift }: PostCardProps) {
  if (!post || !post.author) {
    return null;
  }

  return (
    <div className="bg-card rounded-2xl shadow-xl overflow-hidden p-6 transition-transform transform hover:scale-[1.01] duration-300 border border-border">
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
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
              <span>12.5K Likes</span>
          </Button>
          <Button onClick={() => onGift(post)} className="bg-gradient-to-r from-[hsl(var(--primary-gradient-from))] to-[hsl(var(--primary-gradient-to))] text-primary-foreground px-4 py-2 rounded-full font-bold hover:opacity-90 transition duration-200 shadow-neon-primary">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 mr-2">
                  <path d="M11.25 4.5385c-.328 0-.649.123-.9.36l-8.577 8.577a.75.75 0 0 0 0 1.061l.142.142a.75.75 0 0 0 1.06 0L12 6.03l8.325 8.326a.75.75 0 0 0 1.06 0l.142-.142a.75.75 0 0 0 0-1.06L12.9.8985a2.25 2.25 0 0 0-3.182 0l-7.234 7.234a.75.75 0 0 0 1.06 1.06l7.234-7.234c.24-.24.56-.36.9-.36Zm9.75 14.2125c.328 0 .649-.123.9-.36l.142-.142a.75.75 0 0 0 0-1.06l-8.325-8.326c-.24-.24-.56-.36-.9-.36s-.661.12-.9.36l-8.577 8.577a.75.75 0 0 0 0 1.061l.142.142a.75.75 0 0 0 1.06 0L12 18.03l8.325-8.326c.24-.24.56-.36.9-.36Z" />
              </svg>
              <span>Gift Now</span>
          </Button>
      </div>
    </div>
  );
}
