
"use client";

import { useState } from 'react';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Flame } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function AdminPage() {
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
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8">
        <div className="mx-auto w-full max-w-xl">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Flame className="h-6 w-6 text-primary" />
                        Admin Controls
                    </CardTitle>
                    <CardDescription>
                        Manage the application phases and other settings.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div>
                            <h3 className="font-semibold">Points Phase</h3>
                            <p className="text-sm text-muted-foreground">
                                Users earn points for activities.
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
                                {isPointsPhaseActive ? 'Turn Off' : 'Turn On'}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </main>
      <footer className="text-center py-6 px-4 text-gray-600 text-sm border-t border-gray-800 rounded-t-lg">
        © 2025 Mnyama.
      </footer>
    </div>
  );
}
