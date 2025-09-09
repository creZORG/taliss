
'use client';

import { 
    Sidebar,
    SidebarContent, 
    SidebarHeader, 
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarFooter,
    useSidebar
} from '@/components/ui/sidebar';
import { 
    User, 
    Wallet, 
    Bookmark, 
    LifeBuoy, 
    MessageSquareDashed, 
    Settings,
    LogOut
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useUser } from '@/hooks/use-user';
import { Separator } from '../ui/separator';
import { Button } from '../ui/button';
import Link from 'next/link';
import { auth } from '@/lib/firebase';

export default function RightSidebar() {
    const { profile } = useUser();
    const { state } = useSidebar();
    
    if (!profile) return null;

    const userInitial = profile.displayName ? profile.displayName.charAt(0) : (profile.email ? profile.email.charAt(0).toUpperCase() : '?');

    return (
        <Sidebar side="right" variant="sidebar" collapsible="icon" className="hidden xl:flex">
            <SidebarHeader>
                {state === 'expanded' && (
                    <div className="flex flex-col items-center text-center p-4">
                        <Avatar className="h-20 w-20 mb-2 border-2 border-primary">
                            <AvatarImage src={profile.photoURL!} />
                            <AvatarFallback>{userInitial}</AvatarFallback>
                        </Avatar>
                        <h3 className="font-semibold">{profile.displayName}</h3>
                        <p className="text-xs text-muted-foreground">@{profile.username}</p>
                    </div>
                )}
            </SidebarHeader>
            <SidebarContent>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Profile">
                            <User />
                            <span>Profile Preview</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Wallet">
                            <Wallet />
                            <span>Wallet</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Saved Vault">
                            <Bookmark />
                            <span>Saved Vault</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Random Chat">
                            <MessageSquareDashed />
                            <span>Random Chat</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
                <Separator className="my-2" />
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Support">
                            <LifeBuoy />
                             <span>Support</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                         <Link href="/profile?tab=settings">
                            <SidebarMenuButton tooltip="Settings">
                                <Settings />
                                <span>Settings</span>
                            </SidebarMenuButton>
                        </Link>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Logout" onClick={() => auth.signOut()}>
                            <LogOut />
                            <span>Logout</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
