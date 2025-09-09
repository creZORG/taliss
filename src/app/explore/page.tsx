
'use client';

import { useEffect, useActionState } from 'react';
import * as React from 'react';
import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dices, Loader2, UserX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser } from '@/hooks/use-user';
import { handleJoinRandomChatQueue, handleLeaveRandomChatQueue } from '../actions';
import { useToast } from '@/hooks/use-toast';
import { listenForMatch, leaveRandomChat } from '@/lib/random-chat-service';
import { useRouter }from 'next/navigation';
import { UserProfile } from '@/lib/user-service';
import { useFormStatus } from 'react-dom';

const initialState = {
    message: null,
    error: null,
};

function JoinQueueButton({ isQueued, disabled }: { isQueued: boolean, disabled: boolean }) {
    const { pending } = useFormStatus();
    
    return (
         <Button type="submit" size="lg" disabled={pending || disabled}>
            {pending || isQueued ? (
                <>
                    <Loader2 className="mr-2 animate-spin" />
                    Searching for a user...
                </>
            ) : (
                <>
                    <Dices className="mr-2" />
                    Start Chatting
                </>
            )}
        </Button>
    )
}

function CancelQueueButton() {
     const { pending } = useFormStatus();
    return (
        <Button type="submit" variant="outline" size="lg" disabled={pending}>
            {pending && <Loader2 className="mr-2 animate-spin" />}
            Cancel Search
        </Button>
    )
}


export default function ExplorePage() {
    const { user, profile } = useUser();
    const { toast } = useToast();
    const router = useRouter();

    const [isQueued, setIsQueued] = React.useState(false);
    
    const [joinState, joinAction] = useActionState(handleJoinRandomChatQueue, initialState);
    const [leaveState, leaveAction] = useActionState(handleLeaveRandomChatQueue, initialState);

     useEffect(() => {
        if (!user || !isQueued) return;

        const unsubscribe = listenForMatch(user.uid, (chatId) => {
            if (chatId) {
                toast({ title: "Match Found!", description: "Connecting you to the chat..."});
                router.push(`/messages?c=${chatId}`);
            }
        });

        // Cleanup listener when component unmounts or user leaves queue
        return () => unsubscribe();

    }, [user, isQueued, router, toast]);

    const onJoinSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsQueued(true);
        const formData = new FormData(e.currentTarget);
        joinAction(formData);
    }
    
     const onLeaveSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsQueued(false);
        const formData = new FormData(e.currentTarget);
        leaveAction(formData);
    }

    const mockData = {
        age: 28,
        country: "Kenya",
        gender: "Male"
    }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8">
        <div className="mx-auto w-full max-w-2xl space-y-8 text-center">
            <Card className="bg-card/50 border-primary/20">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold text-primary flex items-center justify-center gap-3">
                        <Dices />
                        Random Chat
                    </CardTitle>
                    <CardDescription className="text-lg max-w-md mx-auto">
                        Connect with a random person from the Mnyama community for an anonymous, ephemeral chat.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <p className="text-muted-foreground">
                        Your name and profile will be hidden. Only your country, age, and gender will be shown.
                    </p>
                    
                    {isQueued ? (
                        <div className="flex flex-col items-center gap-4">
                            <form onSubmit={onJoinSubmit}>
                                 <input type="hidden" name="uid" value={user?.uid} />
                                <input type="hidden" name="age" value={mockData.age} />
                                <input type="hidden" name="gender" value={mockData.gender} />
                                <input type="hidden" name="country" value={mockData.country} />
                                <JoinQueueButton isQueued={isQueued} disabled={true} />
                            </form>
                            <form onSubmit={onLeaveSubmit}>
                                <input type="hidden" name="uid" value={user?.uid} />
                                <CancelQueueButton />
                            </form>
                        </div>
                    ) : (
                         <form onSubmit={onJoinSubmit}>
                            <input type="hidden" name="uid" value={user?.uid} />
                            <input type="hidden" name="age" value={mockData.age} />
                            <input type="hidden" name="gender" value={mockData.gender} />
                            <input type="hidden" name="country" value={mockData.country} />
                            <JoinQueueButton isQueued={isQueued} disabled={false} />
                        </form>
                    )}

                    <div className="text-xs text-muted-foreground p-4 border rounded-lg max-w-sm mx-auto">
                        Conversations are deleted forever once one person leaves the chat. Please be respectful.
                    </div>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
