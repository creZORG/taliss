
'use client';

import { 
    User, 
    Wallet, 
    Bookmark, 
    LifeBuoy, 
    MessageSquareDashed, 
    Settings,
    LogOut
} from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';
import { auth } from '@/lib/firebase';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useUser } from '@/hooks/use-user';
import ProfilePreviewDialog from '../profile/ProfilePreviewDialog';
import { useState } from 'react';

const actions = [
    { icon: User, tooltip: "Profile", href: "/profile" },
    { icon: Wallet, tooltip: "Wallet", href: "/wallet" },
    { icon: Bookmark, tooltip: "Saved Vault", href: "#" },
    { icon: MessageSquareDashed, tooltip: "Random Chat", href: "#" },
    { icon: LifeBuoy, tooltip: "Support", href: "#" },
    { icon: Settings, tooltip: "Settings", href: "/profile?tab=settings" },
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
        <div className="hidden xl:flex flex-col justify-center fixed right-4 top-0 h-full z-20">
            <div className="bg-card/60 backdrop-blur-md border border-border p-2 rounded-full shadow-lg h-auto max-h-[60vh]">
                 <TooltipProvider>
                    <div className="flex flex-col items-center gap-2">
                        {actions.map((item) => (
                            <Tooltip key={item.tooltip}>
                                <TooltipTrigger asChild>
                                    <Link href={item.href} onClick={(e) => handleProfileClick(e, item.href)}>
                                        <Button variant="ghost" size="icon" className="rounded-full h-10 w-10">
                                            <item.icon className="h-5 w-5" />
                                        </Button>
                                    </Link>
                                </TooltipTrigger>
                                <TooltipContent side="left">
                                    <p>{item.tooltip}</p>
                                </TooltipContent>
                            </Tooltip>
                        ))}
                    </div>
                </TooltipProvider>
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

