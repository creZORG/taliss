
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function AdminDashboardPage() {
  const [isPointsPhaseActive, setIsPointsPhaseActive] = useState(true);
  const { toast } = useToast();

  const togglePhase = () => {
    toast({
        title: "Backend Required",
        description: "This feature requires backend integration to persist the state.",
        variant: "destructive",
    });
    // setIsPointsPhaseActive(!isPointsPhaseActive);
    // In a real app, you would call a function to update the value in Firebase
  };

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        </div>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Flame className="h-6 w-6 text-primary" />
                    Application Controls
                </CardTitle>
                <CardDescription>
                    Manage the application phases and other global settings.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                        <h3 className="font-semibold">Points Phase</h3>
                        <p className="text-sm text-muted-foreground">
                            Controls whether users earn points for activities.
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <span 
                            className={cn(
                                "text-sm font-bold",
                                isPointsPhaseActive ? "text-green-400" : "text-red-400"
                            )}
                        >
                            {isPointsPhaseActive ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                         <Button onClick={togglePhase} variant="outline">
                            {isPointsPhaseActive ? 'Deactivate' : 'Activate'}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
