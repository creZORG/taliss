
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
            {/* This component no longer renders the button, it is now in RightSidebar. It only handles the dialog logic. */}
            {user && <CreatePostDialog isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} />}
        </>
    );
}
