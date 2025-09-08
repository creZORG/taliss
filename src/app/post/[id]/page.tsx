
"use client";

import { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import PostCard from '@/components/feed/PostCard';
import SendGiftDialog from '@/components/gifting/SendGiftDialog';
import type { Post } from '@/lib/types';
import CommentSection from '@/components/comments/CommentSection';
import { Separator } from '@/components/ui/separator';
import { getPostById, getThreadByPostId } from '@/lib/post-service';
import PostCardSkeleton from '@/components/feed/PostCardSkeleton';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { Card, CardContent } from '@/components/ui/card';
import { Lock } from 'lucide-react';
import PostFeed from '@/components/feed/PostFeed';

export default function PostDetailPage() {
  const { id } = useParams();
  const postId = Array.isArray(id) ? id[0] : id;
  const { toast } = useToast();
  const { user, loading: userLoading } = useUser();

  const [post, setPost] = useState<Post | null>(null);
  const [threadPosts, setThreadPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);

  useEffect(() => {
    if (!postId || userLoading) return;
    
    async function fetchPostAndThread() {
      try {
        setLoading(true);
        const fetchedPost = await getPostById(postId, user?.uid);
        if (fetchedPost) {
          setPost(fetchedPost);
          setAccessDenied(false);

          if (fetchedPost.threadId) {
            const fetchedThread = await getThreadByPostId(postId);
            setThreadPosts(fetchedThread);
          } else {
            setThreadPosts([]);
          }

        } else {
          // This can mean not found OR access denied.
          setPost(null);
          setThreadPosts([]);
          setAccessDenied(true);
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

    fetchPostAndThread();
  }, [postId, toast, user, userLoading]);
  

  const handleOpenGiftDialog = (postToGift: Post) => {
    setIsGiftDialogOpen(true);
  };

  if (loading || userLoading) {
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

  if (accessDenied) {
      return (
         <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex flex-1 flex-col items-center gap-4 p-4 md:gap-8 md:p-8">
                <div className="w-full max-w-xl">
                   <Card className="text-center p-8">
                       <CardContent className="flex flex-col items-center gap-4">
                           <Lock className="h-12 w-12 text-muted-foreground" />
                           <h2 className="text-2xl font-bold">Post Not Found</h2>
                           <p className="text-muted-foreground">This post may have been deleted, or it might be from a private tribe you're not a member of.</p>
                       </CardContent>
                   </Card>
                </div>
            </main>
        </div>
      )
  }

  if (!post) {
    return notFound();
  }

  const isThread = threadPosts.length > 1;

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex flex-1 flex-col items-center gap-4 p-4 md:gap-8 md:p-8">
        <div className="w-full max-w-xl">
          {isThread ? (
            <PostFeed posts={threadPosts} onGift={handleOpenGiftDialog} />
          ) : (
             <PostCard post={post} onGift={handleOpenGiftDialog} isClickable={false} />
          )}
          <Separator className="my-6" />
          <CommentSection postId={post.id} />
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
