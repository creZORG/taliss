
"use client";

import type { Comment } from '@/lib/types';
import CommentForm from './CommentForm';
import CommentList from './CommentList';
import { useState } from 'react';
import { mockUser } from '@/lib/mock-data';

interface CommentSectionProps {
  comments: Comment[];
}

export default function CommentSection({ comments: initialComments }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);

  // This function is a placeholder for the real backend logic.
  // It optimistically updates the UI.
  const handleAddComment = (content: string) => {
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      author: mockUser, // In a real app, this would be the currently logged-in user
      content,
      createdAt: 'Just now',
    };
    setComments((prevComments) => [newComment, ...prevComments]);
  };
  
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-foreground">Comments ({comments.length})</h2>
      <CommentForm onSubmit={handleAddComment} />
      <CommentList comments={comments} />
    </div>
  );
}
