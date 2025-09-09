
'use client';

import { 
    User, 
    Wallet, 
    Settings,
    Plus,
    Compass,
    Award,
    Sparkles,
    MessageSquare,
} from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import ProfilePreviewDialog from '../profile/ProfilePreviewDialog';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import CreatePostDialog from '../post/CreatePostDialog';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { listenForUnreadConversations } from '@/lib/chat-service';

const actions = [
    { icon: Compass, label: "Discover", href: "/discover" },
    { icon: Wallet, label: "Wallet", href: "/wallet" },
    { icon: Award, label: "Quests", href: "/quests" },
    { icon: Sparkles, label: "Badges", href: "/badges" },
    { icon: Settings, label: "Settings", href: "/profile?tab=settings" },
];

const UnreadBadge = ({ count }: { count: number }) => {
    if (count === 0) return null;
    return (
      <div className="absolute top-1 right-1 flex items-center justify-center">
        <span className="relative flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex items-center justify-center rounded-full h-4 w-4 bg-accent text-xs text-accent-foreground font-bold">
              {count > 9 ? '9+' : count}
            </span>
        </span>
      </div>
    );
  }

export default function RightSidebar() {
    const { user, profile } = useUser();
    const [isCreatePostOpen, setCreatePostOpen] = useState(false);
    const [isPreviewOpen, setPreviewOpen] = useState(false);
    const [unreadConversationsCount, setUnreadConversationsCount] = useState(0);
    const { toast } = useToast();

     useEffect(() => {
        if (user) {
            const unsubscribe = listenForUnreadConversations(user.uid, (count) => {
                setUnreadConversationsCount(count);
            });
            return () => unsubscribe();
        }
    }, [user]);

    if (!profile) return null;

    const handleActionClick = (e: React.MouseEvent, href: string) => {
        if (href === '#') {
            e.preventDefault();
            toast({
                title: "Coming Soon!",
                description: "This feature is under construction."
            });
        }
    }

    return (
        <>
            <div className="hidden md:flex fixed right-4 top-24 z-20">
                 <div className="flex flex-col items-center justify-center gap-4 bg-card/80 backdrop-blur-sm border border-primary rounded-full w-40 h-[80vh] py-6 shadow-lg">
                    {/* Profile Section */}
                     <div className="flex flex-col items-center text-center">
                        <button onClick={() => setPreviewOpen(true)}>
                             <Avatar className="h-16 w-16 mb-2 border-2 border-primary">
                                <AvatarImage src={profile.photoURL} alt={profile.displayName} />
                                <AvatarFallback>{profile.displayName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                        </button>
                        <h3 className="font-semibold text-sm truncate w-full px-2">{profile.displayName}</h3>
                        <p className="text-xs text-muted-foreground">@{profile.username}</p>
                    </div>

                     {/* Post Button */}
                     <Button variant="default" className="w-full rounded-full" onClick={() => setCreatePostOpen(true)}>
                        <Plus className="mr-2" /> Post
                    </Button>

                    {/* Actions Section */}
                    <div className="flex flex-col gap-2 w-full px-4">
                        {actions.map((item) => (
                            <Link href={item.href} key={item.label} onClick={(e) => handleActionClick(e, item.href)}>
                                <Button variant="ghost" className="w-full justify-start rounded-full">
                                    <item.icon className="mr-2" />
                                    {item.label}
                                </Button>
                            </Link>
                        ))}
                         <Link href="/messages">
                            <Button variant="ghost" className="w-full justify-start rounded-full relative">
                                <MessageSquare className="mr-2" />
                                Messages
                                <UnreadBadge count={unreadConversationsCount} />
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>

            <ProfilePreviewDialog
                isOpen={isPreviewOpen}
                onOpenChange={setPreviewOpen}
                user={profile}
            />
            <CreatePostDialog
                isOpen={isCreatePostOpen}
                onOpenChange={setCreatePostOpen}
            />
        </>
    );
}
