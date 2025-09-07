
import type { Post } from '@/lib/types';
import PostCard from '../feed/PostCard';

interface UserPostListProps {
  posts: Post[];
  onGift: (post: Post) => void;
}

export default function UserPostList({ posts, onGift }: UserPostListProps) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold">No Posts Yet</h2>
        <p className="text-muted-foreground">This user hasn't posted anything.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onGift={onGift} isClickable={false} />
      ))}
    </div>
  );
}
