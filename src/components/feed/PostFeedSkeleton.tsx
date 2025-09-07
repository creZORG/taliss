
import PostCardSkeleton from './PostCardSkeleton';

export default function PostFeedSkeleton() {
  return (
    <div className="space-y-4">
      <PostCardSkeleton />
      <PostCardSkeleton />
      <PostCardSkeleton />
    </div>
  );
}
