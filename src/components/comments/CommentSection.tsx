
"use client";

import type { Comment } from '@/lib/types';
import CommentForm from './CommentForm';
import CommentList from './CommentList';
import { useState, useEffect } from 'react';
import { getCommentsForPost } from '@/lib/post-service';

interface CommentSectionProps {
  postId: string;
}

export default function CommentSection({ postId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // This listener provides real-time updates for comments
    const unsubscribe = getCommentsForPost(postId, (loadedComments) => {
        setComments(loadedComments);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [postId]);
  
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-foreground">Comments ({comments.length})</h2>
      <CommentForm postId={postId} />
      {loading ? (
        <p>Loading comments...</p>
      ) : (
        <CommentList comments={comments} postId={postId} />
      )}
    </div>
  );
}

    