
'use client';

import { useState, useEffect } from 'react';
import type { Fire, Post } from '@/lib/types';
import { useUser } from '@/hooks/use-user';
import { getFriendsFires } from '@/lib/post-service';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import CreatePostDialog from '../post/CreatePostDialog';

export default function FiresReel() {
    const { user } = useUser();
    const [fires, setFires] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const [isCreateOpen, setCreateOpen] = useState(false);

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

    const handleAddFire = () => {
        setCreateOpen(true);
    }

    if (!user) {
        return null; // Don't show the component if not logged in
    }

    return (
        <>
        <div className="mb-6 w-full overflow-x-auto pb-2 -ml-4 pl-4">
            <div className="flex items-center space-x-4">
                 {/* Add your own fire button */}
                 <div className="flex flex-col items-center space-y-1 flex-shrink-0">
                    <button 
                        onClick={handleAddFire}
                        className="relative flex h-16 w-16 items-center justify-center rounded-full bg-secondary border-2 border-dashed border-muted-foreground hover:border-primary transition-colors"
                    >
                        <Plus className="h-8 w-8 text-muted-foreground" />
                    </button>
                    <p className="text-xs font-medium text-muted-foreground">Your Fire</p>
                </div>

                {/* Friends' fires */}
                {fires.map((fire) => (
                    <div key={fire.id} className="flex flex-col items-center space-y-1 flex-shrink-0">
                        <button className="relative block h-16 w-16 rounded-full p-1 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500">
                             <Avatar className="h-full w-full border-2 border-background">
                                <AvatarImage src={fire.author.photoURL} />
                                <AvatarFallback>{fire.author.displayName?.charAt(0)}</AvatarFallback>
                            </Avatar>
                        </button>
                        <p className="text-xs font-medium text-foreground truncate w-16">{fire.author.displayName}</p>
                    </div>
                ))}
            </div>
        </div>
        <CreatePostDialog isOpen={isCreateOpen} onOpenChange={setCreateOpen} />
        </>
    );
}
