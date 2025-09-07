
"use client";

import Header from '@/components/layout/Header';
import { useUser } from '@/hooks/use-user';
import ChatSidebar from '@/components/messages/ChatSidebar';
import ChatArea from '@/components/messages/ChatArea';
import { useState, useEffect } from 'react';
import type { ChatConversation } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Loader2, LogIn, MessageSquare } from 'lucide-react';
import { getConversationsForUser } from '@/lib/chat-service';


export default function MessagesPage() {
    const { user, loading } = useUser();
    const [conversations, setConversations] = useState<ChatConversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);
    const [conversationsLoading, setConversationsLoading] = useState(true);

    useEffect(() => {
        if (user) {
            setConversationsLoading(true);
            const unsubscribe = getConversationsForUser(user.uid, (loadedConversations) => {
                setConversations(loadedConversations);
                setConversationsLoading(false);
                // If there's no selected conversation, select the first one
                if (!selectedConversation && loadedConversations.length > 0) {
                   setSelectedConversation(loadedConversations[0]);
                }
            });

            return () => unsubscribe();
        } else if (!loading) {
            setConversationsLoading(false);
        }
    }, [user, loading, selectedConversation]);


    if (loading) {
        return <div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>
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
                    <ChatSidebar 
                        conversations={conversations}
                        selectedConversationId={selectedConversation?.id}
                        onSelectConversation={setSelectedConversation}
                        isLoading={conversationsLoading}
                    />
                </div>
                <main className="flex flex-1 flex-col">
                    {selectedConversation ? (
                        <ChatArea key={selectedConversation.id} conversation={selectedConversation} />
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
