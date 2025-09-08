
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Post } from '@/lib/types';
import { UserProfile } from '@/lib/user-service';
import { Gift, Send } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { mockGifts } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { Card } from '../ui/card';

interface SendGiftDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  post?: Post;
  recipient?: UserProfile;
}

export default function SendGiftDialog({ isOpen, onOpenChange, post, recipient }: SendGiftDialogProps) {
  const [selectedGiftId, setSelectedGiftId] = useState<string | null>(mockGifts[0].id);
  const { toast } = useToast();

  const handleSendGift = () => {
    toast({
        title: "Backend Required",
        description: "This feature requires backend integration to send the gift.",
        variant: "destructive",
    });
    onOpenChange(false);
  }

  const selectedGift = mockGifts.find(g => g.id === selectedGiftId);

  const finalRecipient = recipient || post?.author;

  if (!finalRecipient) {
    // This case should ideally not happen if the dialog is opened correctly.
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline text-2xl">
            <Gift className="h-6 w-6 text-primary" />
            Send a Gift to {finalRecipient.displayName}
          </DialogTitle>
          <DialogDescription>
            Select a gift to show your appreciation. Each gift earns you airdrop points.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          
          <div className="grid gap-2">
            <Label>Choose a Gift</Label>
            <div className="grid grid-cols-3 gap-2">
                {mockGifts.map((gift) => (
                    <Card 
                        key={gift.id}
                        onClick={() => setSelectedGiftId(gift.id)}
                        className={cn(
                            "flex flex-col items-center justify-center p-3 cursor-pointer border-2 hover:border-primary transition-colors",
                            selectedGiftId === gift.id ? "border-primary bg-primary/10" : "border-muted"
                        )}
                    >
                        <div className="text-3xl">{gift.icon}</div>
                        <div className="text-sm font-semibold mt-1">{gift.name}</div>
                        <div className="text-xs text-muted-foreground">{gift.cost} PTKN</div>
                    </Card>
                ))}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="message">Optional Message</Label>
            <Textarea
              id="message"
              placeholder="e.g., Love your content! Keep it up."
              className="min-h-[80px]"
            />
          </div>

        </div>
        <DialogFooter>
          <Button type="submit" size="lg" className="w-full" disabled={!selectedGift} onClick={handleSendGift}>
            <Send className="mr-2 h-4 w-4" />
            Send {selectedGift?.name || 'Gift'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
