
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AdminQuestsPage() {
    const { toast } = useToast();
    
    const handleCreateQuest = () => {
        toast({
            title: "Coming Soon!",
            description: "The quest creation tool is under development."
        });
    }

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Quest Dashboard</h2>
                <Button onClick={handleCreateQuest}>
                    <PlusCircle className="mr-2" />
                    Create New Quest
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Award />
                        Active Quests
                    </CardTitle>
                    <CardDescription>
                        Monitor and manage all active quests.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground text-center py-8">
                        Quest monitoring and management tools are coming soon.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}

    