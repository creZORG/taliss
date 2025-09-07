

"use client";

import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import PostCard from '@/components/feed/PostCard';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import type { Post } from '@/lib/types';
import CommentSection from '@/components/comments/CommentSection';
import { Separator } from '@/components/ui/separator';
import { getPostById, getCommentsForPost } from '@/lib/post-service';
import PostCardSkeleton from '@/components/feed/PostCardSkeleton';
import { useToast } from '@/hooks/use-toast';

export default function PostDetailPage() {
  const { id } = useParams();
  const postId = Array.isArray(id) ? id[0] : id;
  const { toast } = useToast();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);

  useEffect(() => {
    if (!postId) return;
    
    async function fetchPost() {
      try {
        setLoading(true);
        const fetchedPost = await getPostById(postId);
        if (fetchedPost) {
          setPost(fetchedPost);
        } else {
          notFound();
        }
      } catch (error) {
        console.error("Failed to fetch post:", error);
        toast({
          title: "Error",
          description: "Could not load the post.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }

    fetchPost();
  }, [postId, toast]);
  

  const handleOpenGiftDialog = (postToGift: Post) => {
    setIsGiftDialogOpen(true);
  };

  if (loading) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex flex-1 flex-col items-center gap-4 p-4 md:gap-8 md:p-8">
                <div className="w-full max-w-xl">
                    <PostCardSkeleton />
                </div>
            </main>
        </div>
    );
  }

  if (!post) {
    // notFound() is called inside useEffect, but as a fallback:
    return notFound();
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex flex-1 flex-col items-center gap-4 p-4 md:gap-8 md:p-8">
        <div className="w-full max-w-xl">
          <PostCard post={post} onGift={handleOpenGiftDialog} isClickable={false} />
          <Separator className="my-6" />
          <CommentSection postId={post.id} initialComments={post.comments || []} />
        </div>
      </main>
      {post && (
        <SendGiftDialog
          isOpen={isGiftDialogOpen}
          onOpenChange={setIsGiftDialogOpen}
          post={post}
        />
      )}
    </div>
  );
}
