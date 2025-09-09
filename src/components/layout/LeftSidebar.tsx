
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
    Rocket,
    Home,
    MessageSquare,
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
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { useUser } from '@/hooks/use-user';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Separator } from '../ui/separator';

const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Compass, label: "Discover", href: "/discover" },
    { icon: MessageSquare, label: "Messages", href: "/messages" },
    { icon: Wallet, label: "Wallet", href: "/wallet" },
    { icon: Award, label: "Quests", href: "/quests" },
    { icon: Sparkles, label: "Badges", href: "/badges" },
];

export default function LeftSidebar() {
    const { profile } = useUser();
    const { toast } = useToast();
    const { state } = useSidebar();


    if (!profile) return (
         <aside className="hidden w-64 flex-col border-r border-border p-4 lg:flex">
              <nav className="flex flex-col gap-2">
                  <Button variant="ghost" className="justify-start gap-2"><Home /> Home</Button>
                  <Button variant="ghost" className="justify-start gap-2"><Compass /> Discover</Button>
                  <Button variant="ghost" className="justify-start gap-2 w-full"><MessageSquare /> Messages</Button>
              </nav>
        </aside>
    );

    return (
        <Sidebar>
            <SidebarContent>
                <SidebarHeader className="p-4">
                     <div className="flex items-center gap-3">
                         <Avatar className={cn(
                             "h-12 w-12 transition-all duration-300",
                             state === 'collapsed' && 'h-8 w-8'
                             )}>
                            <AvatarImage src={profile.photoURL} alt={profile.displayName} />
                            <AvatarFallback>{profile.displayName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className={cn("flex flex-col transition-opacity duration-200", state === 'collapsed' && 'opacity-0 w-0')}>
                            <p className="font-semibold">{profile.displayName}</p>
                            <p className="text-xs text-muted-foreground">@{profile.username}</p>
                        </div>
                     </div>
                </SidebarHeader>
                <SidebarMenu>
                    {navItems.map((item) => (
                        <SidebarMenuItem key={item.label}>
                            <Link href={item.href}>
                                <SidebarMenuButton tooltip={item.label}>
                                    <item.icon />
                                    <span>{item.label}</span>
                                </SidebarMenuButton>
                            </Link>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarContent>
        </Sidebar>
    );
}
