import type { Post } from '@/lib/types';
import PostCard from './PostCard';

interface PostFeedProps {
  posts: Post[];
  onGift: (post: Post) => void;
}

export default function PostFeed({ posts, onGift }: PostFeedProps) {
  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onGift={onGift} />
      ))}
    </div>
  );
}
