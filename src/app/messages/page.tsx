
"use client";

import Header from '@/components/layout/Header';
import { useUser } from '@/hooks/use-user';
import ChatSidebar from '@/components/messages/ChatSidebar';
import ChatArea from '@/components/messages/ChatArea';
import { useState, useEffect, useCallback } from 'react';
import type { ChatConversation } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Loader2, LogIn, MessageSquare, Dices, UserPlus } from 'lucide-react';
import { getConversationsForUser, markConversationAsRead, createOrGetDirectConversation } from '@/lib/chat-service';
import { useSearchParams, useRouter } from 'next/navigation';
import FiresReel from '@/components/fires/FiresReel';
import { getRandomUser } from '@/lib/user-service';
import { useToast } from '@/hooks/use-toast';
import CreateDMDialog from '@/components/messages/CreateDMDialog';


export default function MessagesPage() {
    const { user, profile, loading } = useUser();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();
    const [conversations, setConversations] = useState<ChatConversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);
    const [conversationsLoading, setConversationsLoading] = useState(true);
    const [isCreatingRandomChat, setIsCreatingRandomChat] = useState(false);
    const [isCreateDMOpen, setIsCreateDMOpen] = useState(false);


    const handleSelectConversation = useCallback((conversation: ChatConversation) => {
        setSelectedConversation(conversation);
        if (user && (conversation.unreadCount?.[user.uid] ?? 0) > 0) {
            markConversationAsRead(conversation.id, user.uid);
        }
    }, [user]);

    useEffect(() => {
        if (user) {
            setConversationsLoading(true);
            const unsubscribe = getConversationsForUser(user.uid, (loadedConversations) => {
                setConversations(loadedConversations);
                setConversationsLoading(false);
                
                const conversationIdFromUrl = searchParams.get('c');

                if (conversationIdFromUrl) {
                    const convoFromUrl = loadedConversations.find(c => c.id === conversationIdFromUrl);
                    if (convoFromUrl) {
                         handleSelectConversation(convoFromUrl);
                         return; // Don't override selection
                    }
                }

                // If there's no selected conversation, select the first one
                if (!selectedConversation && loadedConversations.length > 0) {
                   handleSelectConversation(loadedConversations[0]);
                }
            });

            return () => unsubscribe();
        } else if (!loading) {
            setConversationsLoading(false);
        }
    }, [user, loading, selectedConversation, searchParams, handleSelectConversation]);

    const handleStartRandomChat = async () => {
        if (!user || !profile) return;
        setIsCreatingRandomChat(true);
        try {
            const randomUser = await getRandomUser(user.uid);
            if (randomUser) {
                const convoId = await createOrGetDirectConversation(profile, randomUser);
                router.push(`/messages?c=${convoId}`);
            } else {
                toast({ title: "No users found", description: "Could not find a random user to chat with.", variant: "destructive" });
            }
        } catch (error) {
            console.error("Error starting random chat:", error);
            toast({ title: "Error", description: "Failed to start a random chat. Please try again.", variant: "destructive"});
        } finally {
            setIsCreatingRandomChat(false);
        }
    }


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
        <>
        <div className="flex h-screen w-full flex-col bg-background">
            <Header />
            <div className="p-4 border-b">
                <FiresReel />
            </div>
            <div className="flex flex-1 overflow-hidden border-t">
                <div className="w-80 border-r xl:w-96">
                    <ChatSidebar 
                        conversations={conversations}
                        selectedConversationId={selectedConversation?.id}
                        onSelectConversation={handleSelectConversation}
                        isLoading={conversationsLoading}
                    />
                </div>
                <main className="flex flex-1 flex-col">
                    {selectedConversation ? (
                        <ChatArea key={selectedConversation.id} conversation={selectedConversation} />
                    ) : (
                        <div className="flex flex-1 items-center justify-center text-center text-muted-foreground p-8">
                           <div className="flex flex-col items-center gap-6">
                               <MessageSquare className="h-20 w-20" />
                               <div className="space-y-2">
                                   <h2 className="text-2xl font-semibold text-foreground">Welcome to your Inbox</h2>
                                   <p>Select a conversation from the sidebar, or start a new one.</p>
                               </div>
                               <div className="flex gap-4">
                                    <Button size="lg" onClick={handleStartRandomChat} disabled={isCreatingRandomChat}>
                                        {isCreatingRandomChat ? <Loader2 className="mr-2 animate-spin"/> : <Dices className="mr-2" />}
                                        Random Chat
                                    </Button>
                                     <Button size="lg" variant="outline" onClick={() => setIsCreateDMOpen(true)}>
                                        <UserPlus className="mr-2" />
                                        New Message
                                    </Button>
                               </div>
                           </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
        <CreateDMDialog isOpen={isCreateDMOpen} onOpenChange={setIsCreateDMOpen} />
        </>
    );
}
