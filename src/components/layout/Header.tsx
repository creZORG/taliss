
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Notifications from '../notifications/Notifications';
import { useUser } from '@/hooks/use-user';
import ThemeToggle from '../theme/ThemeToggle';
import { MessageSquare } from 'lucide-react';
import { listenForUnreadConversations } from '@/lib/chat-service';
import { useEffect, useState } from 'react';


const UnreadBadge = ({ count }: { count: number }) => {
    if (count === 0) return null;
    return (
      <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/3 flex items-center justify-center">
        <span className="relative flex h-5 w-5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex items-center justify-center rounded-full h-5 w-5 bg-accent text-xs text-accent-foreground font-bold">
              {count > 9 ? '9+' : count}
            </span>
        </span>
      </div>
    );
}


export default function Header() {
  const { user, loading } = useUser();
  const [unreadConversationsCount, setUnreadConversationsCount] = useState(0);

   useEffect(() => {
    if (user) {
        const unsubscribe = listenForUnreadConversations(user.uid, (count) => {
            setUnreadConversationsCount(count);
        });
        return () => unsubscribe();
    }
  }, [user]);

  const renderLeftSection = () => (
    <Link href="/" className="flex items-center space-x-3">
      <Image
        src="https://i.postimg.cc/bJP0wF8p/Gemini-Generated-Image-zcyovqzcyovqzcyo.png"
        alt="GiftChain Logo"
        width={40}
        height={40}
        className="rounded-full"
      />
      <div className="hidden items-baseline space-x-2 sm:flex">
          <h1 className="text-2xl font-bold text-primary">GiftChain</h1>
      </div>
    </Link>
  );

  return (
    <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm shadow-sm py-3 px-6 md:px-12 flex justify-between items-center border-b border-border">
      <div className="flex items-center gap-4">
        {renderLeftSection()}
      </div>
      
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {!loading && user && (
            <>
                <Link href="/messages" className="relative">
                    <Button variant="outline" size="icon" className="rounded-full">
                        <MessageSquare className="h-5 w-5" />
                        <UnreadBadge count={unreadConversationsCount} />
                        <span className="sr-only">Messages</span>
                    </Button>
                </Link>
                <Notifications />
            </>
        )}
         {!user && !loading && (
             <Button asChild>
                <Link href="/login">Login</Link>
            </Button>
         )}
      </div>
    </header>
  );
}
