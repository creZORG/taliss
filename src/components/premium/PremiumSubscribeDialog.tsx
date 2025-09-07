
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Eye, Sparkles, UserCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface PremiumSubscribeDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const premiumFeatures = [
    {
        icon: Eye,
        title: "See Who Views Your Profile",
        description: "Get notified whenever another user visits your profile page."
    },
    {
        icon: UserCheck,
        title: "Premium Badge",
        description: "Stand out from the crowd with an exclusive badge next to your name."
    },
    {
        icon: Sparkles,
        title: "Advanced Customization",
        description: "Unlock additional themes and profile customization options."
    },
];

// In a real app, this would come from a global state/context or Firebase
const IS_POINTS_PHASE = true;
const PRICE = IS_POINTS_PHASE ? "5000 PTKN" : "~$3.50 of $NYAMA";

export default function PremiumSubscribeDialog({ isOpen, onOpenChange }: PremiumSubscribeDialogProps) {
  const { toast } = useToast();

  const handleSubscribe = () => {
    toast({
        title: "Backend Required",
        description: `Subscribing requires backend integration.`,
        variant: "destructive",
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
           <div className="text-center space-y-2 mb-4">
                <Sparkles className="h-12 w-12 mx-auto text-primary animate-pulse" />
                <DialogTitle className="text-3xl font-bold text-primary">Go Premium</DialogTitle>
                <DialogDescription className="text-lg">
                    Unlock exclusive features and show your support.
                </DialogDescription>
            </div>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
            <Card className="bg-secondary/50">
                 <CardHeader>
                    <CardTitle className="text-base">Premium Features</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                   {premiumFeatures.map(feature => (
                       <div key={feature.title} className="flex items-start gap-3">
                           <div className="bg-primary/10 text-primary p-1.5 rounded-full mt-1">
                               <feature.icon className="h-4 w-4" />
                           </div>
                           <div>
                               <h3 className="font-semibold text-sm">{feature.title}</h3>
                               <p className="text-muted-foreground text-xs">{feature.description}</p>
                           </div>
                       </div>
                   ))}
                </CardContent>
            </Card>

            <Card className="text-center">
                 <CardHeader>
                    <CardTitle>Subscribe Now</CardTitle>
                </CardHeader>
                <CardContent>
                     <p className="text-3xl font-bold text-primary">{PRICE}</p>
                     <p className="text-xs text-muted-foreground">per 50 days</p>
                </CardContent>
            </Card>

        </div>

        <DialogFooter>
          <Button size="lg" className="w-full" onClick={handleSubscribe}>
            <Sparkles className="mr-2"/>
            Subscribe with {IS_POINTS_PHASE ? "Testnet Tokens" : "$NYAMA"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
