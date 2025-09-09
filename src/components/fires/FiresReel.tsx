
'use client';

import { useState, useEffect } from 'react';
import type { Fire, Post } from '@/lib/types';
import { useUser } from '@/hooks/use-user';
import { getFriendsFires } from '@/lib/post-service';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Mock data for initial UI development
const mockFires: Fire[] = [
    {
        id: 'fire-1',
        author: { uid: 'user-2-uid', displayName: 'Amina', photoURL: 'https://placehold.co/100x100/4e73df/FFFFFF?text=A' },
        mediaUrl: 'https://picsum.photos/id/1015/400/700',
        createdAt: new Date() as any,
    },
    {
        id: 'fire-2',
        author: { uid: 'user-3-uid', displayName: 'Kwame', photoURL: 'https://placehold.co/100x100/1cc88a/FFFFFF?text=K' },
        mediaUrl: 'https://picsum.photos/id/1025/400/700',
        createdAt: new Date() as any,
    },
    {
        id: 'fire-3',
        author: { uid: 'user-4-uid', displayName: 'Chris', photoURL: 'https://placehold.co/100x100/f6c23e/FFFFFF?text=C' },
        mediaUrl: 'https://picsum.photos/id/103/400/700',
        createdAt: new Date() as any,
    },
];

export default function FiresReel() {
    const { user } = useUser();
    const [fires, setFires] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    // The backend logic is ready, but we'll use mock data for now
    // to allow for UI styling without needing real "Fire" posts in the DB.
    // To switch to real data, uncomment this useEffect and replace `mockFires` below.
    /*
    useEffect(() => {
        if (user) {
            setLoading(true);
            getFriendsFires(user.uid)
                .then(setFires)
                .catch(err => {
                    console.error("Failed to fetch fires:", err);
                    toast({
                        title: "Could not load Fires",
                        description: "There was an error fetching the latest Fires.",
                        variant: "destructive"
                    });
                })
                .finally(() => setLoading(false));
        } else if (!user) {
             setLoading(false);
             setFires([]);
        }
    }, [user, toast]);
    */

    const handleAddFire = () => {
        toast({
            title: "Coming Soon!",
            description: "The ability to create your own Fire is coming soon."
        })
    }

    // Using mock data for now
    const displayFires = mockFires;

    if (!user) {
        return null; // Don't show the component if not logged in
    }

    return (
        <div className="mb-6">
            <div className="flex items-center space-x-4">
                 {/* Add your own fire button */}
                 <div className="flex flex-col items-center space-y-1">
                    <button 
                        onClick={handleAddFire}
                        className="relative flex h-16 w-16 items-center justify-center rounded-full bg-secondary border-2 border-dashed border-muted-foreground hover:border-primary transition-colors"
                    >
                        <Plus className="h-8 w-8 text-muted-foreground" />
                    </button>
                    <p className="text-xs font-medium text-muted-foreground">Your Fire</p>
                </div>

                {/* Friends' fires */}
                {displayFires.map((fire) => (
                    <div key={fire.id} className="flex flex-col items-center space-y-1">
                        <button className="relative block h-16 w-16 rounded-full p-1 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500">
                             <Avatar className="h-full w-full border-2 border-background">
                                <AvatarImage src={fire.author.photoURL} />
                                <AvatarFallback>{fire.author.displayName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                        </button>
                        <p className="text-xs font-medium text-foreground">{fire.author.displayName}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
