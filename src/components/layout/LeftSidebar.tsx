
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
} from "@/components/ui/sidebar"
import { useUser } from '@/hooks/use-user';

const navItems = [
    { icon: Home, label: "Home", href: "/" },
    { icon: Compass, label: "Discover", href: "/discover" },
    { icon: MessageSquare, label: "Messages", href: "/messages" },
];

export default function LeftSidebar() {
    const { profile } = useUser();

    if (!profile) return (
         <aside className="hidden w-64 flex-col border-r border-border p-4 lg:flex">
              <nav className="flex flex-col gap-2 pt-12">
                  <Link href="/"><button className="flex items-center gap-2 p-2 rounded-md hover:bg-secondary w-full text-left"><Home /> Home</button></Link>
                  <Link href="/discover"><button className="flex items-center gap-2 p-2 rounded-md hover:bg-secondary w-full text-left"><Compass /> Discover</button></Link>
                  <Link href="/messages"><button className="flex items-center gap-2 p-2 rounded-md hover:bg-secondary w-full text-left"><MessageSquare /> Messages</button></Link>
              </nav>
        </aside>
    );

    return (
        <Sidebar>
            <SidebarContent>
                 {/* This header acts as a spacer to push content below the main app header */}
                <SidebarHeader className="h-16" />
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
