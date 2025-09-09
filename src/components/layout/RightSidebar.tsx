
'use client';

import { 
    User, 
    Wallet, 
    Bookmark, 
    LifeBuoy, 
    MessageSquareDashed, 
    Settings
} from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';
import { auth } from '@/lib/firebase';
import { useUser } from '@/hooks/use-user';
import ProfilePreviewDialog from '../profile/ProfilePreviewDialog';
import { useState } from 'react';
import { cn } from '@/lib/utils';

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

    if (!profile) return null;

    const handleProfileClick = (e: React.MouseEvent, href: string) => {
        if (href === '/profile') {
            e.preventDefault();
            setPreviewOpen(true);
        }
    }

    return (
        <>
            {/* This is the floating pill for medium screens and up */}
            <div className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 h-[60vh] z-20">
                <div className="bg-card/60 backdrop-blur-md border border-border p-3 rounded-full shadow-lg flex flex-col justify-center gap-2">
                    {actions.map((item) => (
                        <Link href={item.href} key={item.label} onClick={(e) => handleProfileClick(e, item.href)}>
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
        </>
    );
}
