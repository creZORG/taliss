
'use client';

import { 
    User, 
    Wallet, 
    Bookmark, 
    LifeBuoy, 
    MessageSquareDashed, 
    Settings,
    Plus
} from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import ProfilePreviewDialog from '../profile/ProfilePreviewDialog';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import CreatePostDialog from '../post/CreatePostDialog';

const actions = [
    { icon: User, label: "Profile", href: "/profile" },
    { icon: Wallet, label: "Wallet", href: "/wallet" },
    { icon: Bookmark, label: "Saved Vault", href: "#" },
    { icon: MessageSquareDashed, label: "Random Chat", href: "#" },
    { icon: LifeBuoy, label: "Support", href: "#" },
    { icon: Settings, label: "Settings", href: "/profile?tab=settings" },
];

export default function RightSidebar() {
    const { profile } = useUser();
    const [isPreviewOpen, setPreviewOpen] = useState(false);
    const [isCreatePostOpen, setCreatePostOpen] = useState(false);
    const { toast } = useToast();

    if (!profile) return null;

    const handleActionClick = (e: React.MouseEvent, href: string) => {
        if (href === '/profile') {
            e.preventDefault();
            setPreviewOpen(true);
        }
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
            <div className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 h-[80vh] z-20 w-40">
                <div className="bg-card/60 backdrop-blur-md border border-primary p-3 rounded-full shadow-lg flex flex-col items-center justify-center gap-2 w-full">
                    {/* Centered Post Button at the top */}
                    <div className="mb-4">
                         <Button 
                            variant="default" 
                            size="icon" 
                            className="h-14 w-14 rounded-full shadow-lg"
                            onClick={() => setCreatePostOpen(true)}
                        >
                            <Plus className="h-8 w-8" />
                        </Button>
                    </div>

                    {/* Regular actions */}
                    {actions.map((item) => (
                        <Link href={item.href} key={item.label} onClick={(e) => handleActionClick(e, item.href)} className="w-full">
                            <Button variant="ghost" className="w-full justify-start gap-3 px-4 h-12 rounded-full text-base">
                                <item.icon className="h-5 w-5" />
                                <span>{item.label}</span>
                            </Button>
                        </Link>
                    ))}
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
