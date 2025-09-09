
'use client';

import { 
    User, 
    Wallet, 
    Settings,
    Plus,
    Compass,
    Award,
    Sparkles,
    Bookmark,
    FolderHeart,
} from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import ProfilePreviewDialog from '../profile/ProfilePreviewDialog';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import CreatePostDialog from '../post/CreatePostDialog';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';

const actions = [
    { icon: Compass, label: "Discover", href: "/discover" },
    { icon: Wallet, label: "Wallet", href: "/wallet" },
    { icon: Award, label: "Quests", href: "/quests" },
    { icon: FolderHeart, label: "Vault", href: "/vault" },
    { icon: Bookmark, label: "Bookmarks", href: "/bookmarks" },
    { icon: Settings, label: "Settings", href: "/profile?tab=settings" },
];

export default function RightSidebar() {
    const { user, profile } = useUser();
    const [isCreatePostOpen, setCreatePostOpen] = useState(false);
    const [isPreviewOpen, setPreviewOpen] = useState(false);
    const { toast } = useToast();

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
                 <div className="flex flex-col items-center justify-start gap-4 bg-card/80 backdrop-blur-sm border border-primary rounded-full w-40 h-[68vh] py-6 shadow-lg">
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
                     <Button variant="default" className="rounded-full" onClick={() => setCreatePostOpen(true)}>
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
