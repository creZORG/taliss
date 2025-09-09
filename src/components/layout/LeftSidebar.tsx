
'use client';

import { 
    Home,
    Compass,
    MessageSquare,
} from 'lucide-react';
import Link from 'next/link';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar"
import { useUser } from '@/hooks/use-user';
import { cn } from '@/lib/utils';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';

const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Compass, label: "Discover", href: "/discover" },
    { icon: MessageSquare, label: "Messages", href: "/messages" },
];

export default function LeftSidebar() {
    const { profile } = useUser();
    const { state } = useSidebar();


    if (!profile) return (
         <aside className="hidden w-64 flex-col border-r border-border p-4 lg:flex">
              <nav className="flex flex-col gap-2">
                  <Link href="/"><button className="flex items-center gap-2 p-2 rounded-md hover:bg-secondary w-full text-left"><Home /> Home</button></Link>
                  <Link href="/discover"><button className="flex items-center gap-2 p-2 rounded-md hover:bg-secondary w-full text-left"><Compass /> Discover</button></Link>
                  <Link href="/messages"><button className="flex items-center gap-2 p-2 rounded-md hover:bg-secondary w-full text-left"><MessageSquare /> Messages</button></Link>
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
