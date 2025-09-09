
'use client';

import Header from '@/components/layout/Header';
import { useUser } from '@/hooks/use-user';
import ChatSidebar from '@/components/messages/ChatSidebar';
import ChatArea from '@/components/messages/ChatArea';
import { useState, useEffect, useCallback } from 'react';
import type { ChatConversation } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Loader2, LogIn, MessageSquare, Dices, UserPlus, Users } from 'lucide-react';
import { getConversationsForUser, markConversationAsRead, getGroupConversationsForUser, getDirectConversationsForUser } from '@/lib/chat-service';
import { useSearchParams } from 'next/navigation';
import FiresReel from '@/components/fires/FiresReel';
import CreateDMDialog from '@/components/messages/CreateDMDialog';
import { UserProfile, getFollowers, getFollowing, getUserProfileOnce } from '@/lib/user-service';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function MessagesPage() {
    const { user, loading } = useUser();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();

    const [allConversations, setAllConversations] = useState<ChatConversation[]>([]);
    const [dmConversations, setDmConversations] = useState<ChatConversation[]>([]);
    const [clanConversations, setClanConversations] = useState<ChatConversation[]>([]);
    const [friends, setFriends] = useState<UserProfile[]>([]);

    const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);
    const [conversationsLoading, setConversationsLoading] = useState(true);
    const [friendsLoading, setFriendsLoading] = useState(true);

    const [sidebarView, setSidebarView] = useState<'chats' | 'friends' | 'clans'>('chats');
    const [isCreateDMOpen, setIsCreateDMOpen] = useState(false);

    const handleSelectConversation = useCallback((conversation: ChatConversation) => {
        setSelectedConversation(conversation);
        if (user && (conversation.unreadCount?.[user.uid] ?? 0) > 0) {
            markConversationAsRead(conversation.id, user.uid);
        }
        // Update URL without navigating
        window.history.pushState(null, '', `/messages?c=${conversation.id}`);
    }, [user]);

    useEffect(() => {
        if (user) {
            setConversationsLoading(true);
            const unsubscribeAll = getConversationsForUser(user.uid, (loadedConversations) => {
                setAllConversations(loadedConversations);
                setDmConversations(loadedConversations.filter(c => c.type === 'dm' || c.type === 'random'));
                setClanConversations(loadedConversations.filter(c => c.type === 'group'));
                
                const conversationIdFromUrl = searchParams.get('c');

                if (conversationIdFromUrl) {
                    const convoFromUrl = loadedConversations.find(c => c.id === conversationIdFromUrl);
                    if (convoFromUrl) {
                         handleSelectConversation(convoFromUrl);
                         setConversationsLoading(false);
                         return; // Don't override selection
                    }
                }

                // If there's no selected conversation, select the first one if it exists
                if (!selectedConversation && loadedConversations.length > 0) {
                   handleSelectConversation(loadedConversations[0]);
                }
                 setConversationsLoading(false);
            });
            
            // Fetch friends
            const fetchFriends = async () => {
                setFriendsLoading(true);
                try {
                    const following = await getFollowing(user.uid);
                    const followers = await getFollowers(user.uid);
                    const friendUids = following.filter(uid => followers.includes(uid));
                    const friendProfiles = await Promise.all(friendUids.map(uid => getUserProfileOnce(uid)));
                    setFriends(friendProfiles.filter((p): p is UserProfile => p !== null));
                } catch (error) {
                    console.error(error);
                    toast({ title: 'Error fetching friends', variant: 'destructive' });
                } finally {
                    setFriendsLoading(false);
                }
            };
            fetchFriends();

            return () => unsubscribeAll();
        } else if (!loading) {
            setConversationsLoading(false);
            setFriendsLoading(false);
        }
    }, [user, loading, searchParams, handleSelectConversation, toast, selectedConversation]);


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
            <div className="flex flex-1 overflow-hidden border-t">
                <div className="w-full md:w-80 xl:w-96 border-r flex flex-col">
                    <ChatSidebar 
                        conversations={allConversations}
                        dmConversations={dmConversations}
                        clanConversations={clanConversations}
                        friends={friends}
                        selectedConversationId={selectedConversation?.id}
                        onSelectConversation={handleSelectConversation}
                        isLoading={conversationsLoading || friendsLoading}
                        view={sidebarView}
                        onSetView={setSidebarView}
                        onNewChat={() => setIsCreateDMOpen(true)}
                    />
                </div>
                <main className="hidden md:flex flex-1 flex-col">
                    {selectedConversation ? (
                        <ChatArea key={selectedConversation.id} conversation={selectedConversation} />
                    ) : conversationsLoading ? (
                        <div className="flex flex-1 items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    ) : (
                        <div className="flex flex-1 items-center justify-center text-center text-muted-foreground p-8">
                           <div className="flex flex-col items-center gap-6">
                               <MessageSquare className="h-20 w-20" />
                               <div className="space-y-2">
                                   <h2 className="text-2xl font-semibold text-foreground">Welcome to your Inbox</h2>
                                   <p>Select a conversation, or start a new one.</p>
                               </div>
                               <div className="flex gap-4">
                                    <Button size="lg" asChild>
                                        <Link href="/explore">
                                            <Dices className="mr-2" />
                                            Random Chat
                                        </Link>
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
