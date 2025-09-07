
"use client";

import Header from '@/components/layout/Header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from '@/hooks/use-user';
import { mockUser, mockConversations } from '@/lib/mock-data';
import ChatSidebar from '@/components/messages/ChatSidebar';
import ChatArea from '@/components/messages/ChatArea';
import { useState } from 'react';
import type { ChatConversation } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { LogIn, MessageSquare, Users, User } from 'lucide-react';
import { cn } from '@/lib/utils';


export default function MessagesPage() {
    const { user, loading } = useUser();
    const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);

    const tribeName = mockUser.tribe?.name || "Tribe";
    const tribeConversations = mockConversations.filter(c => c.type === 'tribe');
    const groupConversations = mockConversations.filter(c => c.type === 'group');
    const dmConversations = mockConversations.filter(c => c.type === 'dm');

    // Automatically select the first DM conversation on load
    useState(() => {
        if (dmConversations.length > 0) {
            setSelectedConversation(dmConversations[0]);
        }
    });

    if (loading) {
        return <div>Loading...</div>
    }

    if (!user) {
        return (
            <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background text-foreground text-center p-4">
                <Card className="max-w-lg">
                    <CardHeader>
                        <CardTitle className="text-3xl font-bold text-primary">Join the Conversation</CardTitle>
                        <CardDescription>Your messages are waiting for you.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <p>
                            It looks like you're not logged in. Please log in or sign up to view your messages and start interacting.
                        </p>
                        <Button asChild size="lg">
                            <Link href="/login">
                                <LogIn className="mr-2" />
                                Login or Sign Up
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    return (
        <div className="flex h-screen w-full flex-col bg-background">
            <Header />
            <div className="flex flex-1 overflow-hidden border-t">
                <div className="w-80 border-r xl:w-96">
                    <Tabs defaultValue="dms" className="flex h-full flex-col">
                        <div className="p-4">
                             <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="dms">
                                    <User className="mr-2 h-4 w-4" /> DMs
                                </TabsTrigger>
                                <TabsTrigger value="groups">
                                    <Users className="mr-2 h-4 w-4" /> Groups
                                </TabsTrigger>
                                <TabsTrigger value="tribe">
                                    {mockUser.tribe?.icon && <mockUser.tribe.icon className="mr-2 h-4 w-4" />}
                                    {tribeName}
                                </TabsTrigger>
                            </TabsList>
                        </div>
                       
                        <TabsContent value="dms" className="flex-1 overflow-y-auto">
                            <ChatSidebar 
                                conversations={dmConversations} 
                                selectedConversationId={selectedConversation?.id}
                                onSelectConversation={setSelectedConversation}
                            />
                        </TabsContent>
                        <TabsContent value="groups" className="flex-1 overflow-y-auto">
                             <ChatSidebar 
                                conversations={groupConversations} 
                                selectedConversationId={selectedConversation?.id}
                                onSelectConversation={setSelectedConversation}
                            />
                        </TabsContent>
                         <TabsContent value="tribe" className="flex-1 overflow-y-auto">
                             <ChatSidebar 
                                conversations={tribeConversations} 
                                selectedConversationId={selectedConversation?.id}
                                onSelectConversation={setSelectedConversation}
                            />
                        </TabsContent>
                    </Tabs>
                </div>
                <main className="flex flex-1 flex-col">
                    {selectedConversation ? (
                        <ChatArea conversation={selectedConversation} />
                    ) : (
                        <div className="flex flex-1 items-center justify-center text-center text-muted-foreground">
                           <div className="flex flex-col items-center gap-4">
                               <MessageSquare className="h-16 w-16" />
                               <h2 className="text-2xl font-semibold">Select a conversation</h2>
                               <p>Choose a conversation from the sidebar to start messaging.</p>
                           </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

