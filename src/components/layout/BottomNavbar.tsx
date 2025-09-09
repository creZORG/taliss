
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Home, Compass, MessageSquare, Plus, User } from 'lucide-react';
import { useUser } from '@/hooks/use-user';
import { listenForUnreadConversations } from '@/lib/chat-service';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import CreatePostDialog from '../post/CreatePostDialog';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';


const UnreadBadge = ({ count }: { count: number }) => {
  if (count === 0) return null;
  return (
    <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 flex items-center justify-center">
      <span className="relative flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
          <span className="relative inline-flex items-center justify-center rounded-full h-4 w-4 bg-accent text-xs text-accent-foreground font-bold">
            {count > 9 ? '9+' : count}
          </span>
      </span>
    </div>
  );
}

const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/discover', label: 'Discover', icon: Compass },
    { href: '/messages', label: 'Messages', icon: MessageSquare },
    { href: '/profile', label: 'Profile', icon: User },
];

export default function BottomNavbar() {
    const { user, profile, loading } = useUser();
    const pathname = usePathname();
    const [unreadConversationsCount, setUnreadConversationsCount] = useState(0);
    const [isCreatePostOpen, setCreatePostOpen] = useState(false);

    useEffect(() => {
        if (user) {
            const unsubscribe = listenForUnreadConversations(user.uid, (count) => {
                setUnreadConversationsCount(count);
            });
            return () => unsubscribe();
        }
    }, [user]);

    if (loading || !user) {
        return null;
    }
    
    return (
      <>
        <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-background/95 backdrop-blur-sm border-t border-border z-40">
            <div className="grid h-full grid-cols-5 items-center">
                
                {navItems.slice(0, 2).map(item => {
                    const isActive = pathname === item.href;
                    return (
                        <Link href={item.href} key={item.label} className="flex flex-col items-center justify-center h-full">
                            <item.icon className={cn("h-6 w-6", isActive ? "text-primary" : "text-muted-foreground")} />
                            <span className="sr-only">{item.label}</span>
                        </Link>
                    )
                })}
                
                <div className="flex justify-center">
                    <Button
                        onClick={() => setCreatePostOpen(true)}
                        size="lg"
                        className="rounded-full h-12 w-12 p-0 shadow-lg"
                    >
                        <Plus className="h-6 w-6" />
                    </Button>
                </div>
                
                 {navItems.slice(2).map(item => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                         <Link href={item.href} key={item.label} className="relative flex flex-col items-center justify-center h-full">
                            {item.label === 'Messages' ? (
                               <>
                                <item.icon className={cn("h-6 w-6", isActive ? "text-primary" : "text-muted-foreground")} />
                                <UnreadBadge count={unreadConversationsCount} />
                               </>
                            ) : item.label === 'Profile' ? (
                                <Avatar className="h-8 w-8 border-2 border-transparent data-[active=true]:border-primary" data-active={isActive}>
                                    <AvatarImage src={profile?.photoURL || ''} />
                                    <AvatarFallback>{profile?.displayName?.charAt(0)}</AvatarFallback>
                                </Avatar>
                            ) : (
                                <item.icon className={cn("h-6 w-6", isActive ? "text-primary" : "text-muted-foreground")} />
                            )}
                            <span className="sr-only">{item.label}</span>
                        </Link>
                    )
                })}
            </div>
        </div>
        {user && <CreatePostDialog isOpen={isCreatePostOpen} onOpenChange={setCreatePostOpen} />}
      </>
    )
}
