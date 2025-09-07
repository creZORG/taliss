
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, LogIn } from 'lucide-react';
import CreatePostDialog from './CreatePostDialog';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';

export default function CreatePostButton() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const { user } = useUser();
    const { toast } = useToast();

    const handleClick = () => {
        if (!user) {
            toast({
                title: "Authentication Required",
                description: "You must be logged in to create a post.",
                variant: "destructive",
                action: (
                    <Button asChild>
                        <a href="/login">
                            <LogIn className="mr-2"/>
                            Login
                        </a>
                    </Button>
                )
            });
        } else {
            setIsDialogOpen(true);
        }
    }

    return (
        <>
            <Button 
                onClick={handleClick}
                className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-20" 
                size="icon"
            >
                <Plus className="h-8 w-8" />
                <span className="sr-only">Create Post</span>
            </Button>

            {user && <CreatePostDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} />}
        </>
    );
}
