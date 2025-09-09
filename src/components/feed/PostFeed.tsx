
import type { Post } from '@/lib/types';
import PostCard from './PostCard';
import AdCard from '../ads/AdCard';
import React from 'react';

interface PostFeedProps {
  posts: Post[];
  onGift: (post: Post) => void;
  showAds?: boolean;
}

export default function PostFeed({ posts, onGift, showAds = false }: PostFeedProps) {
  const adInterval = 5;

  return (
    <div className="space-y-4">
      {posts.map((post, index) => (
        <React.Fragment key={post.id}>
            <PostCard post={post} onGift={onGift} />
            {showAds && (index + 1) % adInterval === 0 && (
                <AdCard />
            )}
        </React.Fragment>
      ))}
    </div>
  );
}
