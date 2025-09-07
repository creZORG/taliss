
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Post } from '@/lib/types';
import { Gift, Send } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import GasOptimizer from './GasOptimizer';

interface SendGiftDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  post: Post;
}

export default function SendGiftDialog({ isOpen, onOpenChange, post }: SendGiftDialogProps) {
  const [amount, setAmount] = useState('100'); // Default to a reasonable amount
  const { toast } = useToast();

  const handleSendGift = () => {
    toast({
        title: "Backend Required",
        description: "This feature requires backend integration to send the gift.",
        variant: "destructive",
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline text-2xl">
            <Gift className="h-6 w-6 text-primary" />
            Send a Gift to {post.author.displayName}
          </DialogTitle>
          <DialogDescription>
            Show your appreciation by sending some testnet PTKN tokens. Your gift will earn you more points for the airdrop.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="amount">Amount (PTKN)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="e.g., 100"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-lg"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="message">Optional Message</Label>
            <Textarea
              id="message"
              placeholder="e.g., Love your content! Keep it up."
              className="min-h-[80px]"
            />
          </div>
          <GasOptimizer />
        </div>
        <DialogFooter>
          <Button type="submit" size="lg" className="w-full" disabled={!amount} onClick={handleSendGift}>
            <Send className="mr-2 h-4 w-4" />
            Send Gift
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
