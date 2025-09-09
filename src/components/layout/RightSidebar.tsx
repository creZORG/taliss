
'use client';

import { 
    User, 
    Wallet, 
    Bookmark, 
    LifeBuoy, 
    MessageSquareDashed, 
    Settings,
    Plus,
    Compass,
    Award,
    Sparkles,
    Shield,
    Users,
    Swords,
    Gem,
    Leaf,
    Rocket
} from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { useUser } from '@/hooks/use-user';
import ProfilePreviewDialog from '../profile/ProfilePreviewDialog';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import CreatePostDialog from '../post/CreatePostDialog';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Separator } from '../ui/separator';

const actions = [
    { icon: Compass, label: "Discover", href: "/discover" },
    { icon: Wallet, label: "Wallet", href: "/wallet" },
    { icon: Award, label: "Quests", href: "/quests" },
    { icon: Sparkles, label: "Badges", href: "/badges" },
    { icon: Settings, label: "Settings", href: "/profile?tab=settings" },
];

export default function RightSidebar() {
    const { profile } = useUser();
    const [isCreatePostOpen, setCreatePostOpen] = useState(false);
    const { toast } = useToast();
    const { state } = useSidebar();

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
            <Sidebar side="right" variant="floating" collapsible="icon">
                 <SidebarContent className="flex flex-col justify-center">
                    <SidebarMenu className="flex-1 flex flex-col justify-center gap-4">
                         <SidebarMenuItem>
                             <Link href="/profile">
                                <SidebarMenuButton tooltip={{children: "Your Profile", side: "left"}} size="lg">
                                     <Avatar className="size-8">
                                        <AvatarImage src={profile.photoURL} alt={profile.displayName} />
                                        <AvatarFallback>{profile.displayName?.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex flex-col items-start">
                                        <span className="font-semibold">{profile.displayName}</span>
                                        <span className="text-xs text-muted-foreground">@{profile.username}</span>
                                    </div>
                                </SidebarMenuButton>
                            </Link>
                        </SidebarMenuItem>
                        
                        {actions.map((item) => (
                            <SidebarMenuItem key={item.label}>
                                <Link href={item.href} onClick={(e) => handleActionClick(e, item.href)}>
                                    <SidebarMenuButton tooltip={{children: item.label, side: "left"}}>
                                        <item.icon />
                                        <span>{item.label}</span>
                                    </SidebarMenuButton>
                                </Link>
                            </SidebarMenuItem>
                        ))}
                         <SidebarMenuItem>
                            <SidebarMenuButton onClick={() => setCreatePostOpen(true)} tooltip={{children: "Create Post", side: "left"}}>
                                <Plus />
                                <span>Create Post</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                 </SidebarContent>
            </Sidebar>

            <CreatePostDialog
                isOpen={isCreatePostOpen}
                onOpenChange={setCreatePostOpen}
            />
        </>
    );
}
