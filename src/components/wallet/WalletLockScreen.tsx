
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KeyRound, Timer } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface WalletLockScreenProps {
  onUnlock: () => void;
}

export default function WalletLockScreen({ onUnlock }: WalletLockScreenProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { toast } = useToast();

  const handleSetup = () => {
    if (password.length < 8) {
      toast({
        title: "Password Too Short",
        description: "Your password must be at least 8 characters long.",
        variant: "destructive",
      });
      return;
    }
    if (password !== confirmPassword) {
      toast({
        title: "Passwords Do Not Match",
        description: "Please re-enter your password.",
        variant: "destructive",
      });
      return;
    }
    // In a real app, you would hash and store this password securely.
    // For now, we just simulate success.
    toast({
      title: "Wallet Secured",
      description: "Your password has been set.",
    });
    onUnlock();
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
            <KeyRound className="h-8 w-8 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold mt-2">Secure Your Wallet</CardTitle>
        <CardDescription>
          Set a password to encrypt your private key. This password will be required to unlock your wallet and sign transactions.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="wallet-password">New Password</Label>
          <Input 
            id="wallet-password" 
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirm Password</Label>
          <Input 
            id="confirm-password" 
            type="password" 
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            />
        </div>

         <div className="space-y-2">
          <Label htmlFor="lock-timer" className="flex items-center gap-2 text-muted-foreground">
            <Timer className="h-4 w-4" />
            Auto-lock timer
          </Label>
          <Select defaultValue="15">
            <SelectTrigger id="lock-timer" className="w-full">
              <SelectValue placeholder="Set auto-lock duration" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15 minutes</SelectItem>
              <SelectItem value="60">1 hour</SelectItem>
              <SelectItem value="never">Never</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleSetup} className="w-full" size="lg">
          Set Password & Unlock Wallet
        </Button>

        <p className="text-xs text-muted-foreground text-center px-4">
            You are responsible for this password. If you lose it, you will lose access to your funds. We cannot recover it for you.
        </p>
      </CardContent>
    </Card>
  );
}
