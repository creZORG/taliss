
'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { Loader2, PlusCircle, Globe, Lock, Swords, Info } from 'lucide-react';
import Header from '@/components/layout/Header';
import { useRouter } from 'next/navigation';
import { handleCreateTribe } from '@/app/actions';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { Rocket, Gem, Leaf, Shield, Users } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const icons = [
    { name: 'Rocket', component: Rocket },
    { name: 'Gem', component: Gem },
    { name: 'Leaf', component: Leaf },
    { name: 'Shield', component: Shield },
    { name: 'Swords', component: Swords },
    { name: 'Users', component: Users },
];

const categories = ["Art & Music", "Crypto & Web3", "Gaming", "Sports", "Lifestyle", "Technology", "Other"];

const initialState = {
  message: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} size="lg" className="w-full">
      {pending ? <Loader2 className="animate-spin" /> : <PlusCircle />}
      {pending ? 'Creating...' : 'Create Tribe'}
    </Button>
  );
}

export default function CreateTribePage() {
  const [state, formAction] = useActionState(handleCreateTribe, initialState);
  const { toast } = useToast();
  const router = useRouter();
  const { user, loading } = useUser();
  const formRef = useRef<HTMLFormElement>(null);
  
  const [selectedIcon, setSelectedIcon] = useState(icons[0].name);
  const [privacy, setPrivacy] = useState<'public' | 'private'>('public');

  useEffect(() => {
    if (state.message) {
      toast({
        title: 'Success!',
        description: state.message,
      });
      formRef.current?.reset();
      router.push('/discover?tab=tribes');
    }
    if (state.error) {
       toast({
        title: 'Error',
        description: state.error,
        variant: 'destructive',
      });
    }
  }, [state, toast, router]);

  if (loading) {
    return <div className="flex min-h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></div>
  }
  
  if (!user) {
    // Redirect or show a message if the user is not logged in.
    router.push('/login');
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto w-full max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Start a New Tribe</CardTitle>
              <CardDescription>
                Create a community for people to gather, share, and connect.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form ref={formRef} action={formAction} className="space-y-8">
                <input type="hidden" name="uid" value={user.uid} />

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-base">Tribe Name</Label>
                  <Input id="name" name="name" placeholder="The Builders Collective" required />
                </div>
                
                 <div className="space-y-2">
                  <Label htmlFor="description" className="text-base">Tribe Description</Label>
                  <Textarea id="description" name="description" placeholder="A short, catchy description of what your tribe is all about." required maxLength={200} />
                  <p className="text-xs text-muted-foreground flex items-center gap-1"><Info className="h-3 w-3"/> A brief summary of your community's purpose (max 200 characters).</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="bannerUrl">Tribe Banner Image URL</Label>
                        <Input id="bannerUrl" name="bannerUrl" placeholder="https://example.com/banner.png" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="backgroundUrl">Tribe Background Image URL</Label>
                        <Input id="backgroundUrl" name="backgroundUrl" placeholder="https://example.com/background.jpg" />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label className="text-base">Category</Label>
                         <Select name="category" required defaultValue={categories[0]}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map(cat => (
                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-4">
                        <Label className="text-base">Privacy</Label>
                        <RadioGroup value={privacy} onValueChange={(value) => setPrivacy(value as 'public' | 'private')} name="privacy" className="grid grid-cols-2 gap-4">
                            <div>
                                <RadioGroupItem value="public" id="public" className="sr-only" />
                                <Label htmlFor="public" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer [&:has([data-state=checked])]:border-primary">
                                    <Globe className="mb-3 h-6 w-6" />
                                    <span className="font-bold">Public</span>
                                </Label>
                            </div>
                            <div>
                                <RadioGroupItem value="private" id="private" className="sr-only" />
                                <Label htmlFor="private" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer [&:has([data-state=checked])]:border-primary">
                                    <Lock className="mb-3 h-6 w-6" />
                                    <span className="font-bold">Private</span>
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-base">Tribe Icon</Label>
                  <input type="hidden" name="icon" value={selectedIcon} />
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
                    {icons.map((icon) => {
                        const IconComponent = icon.component;
                        return (
                             <div 
                                key={icon.name} 
                                onClick={() => setSelectedIcon(icon.name)}
                                className={cn(
                                    "flex flex-col items-center justify-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-all",
                                    selectedIcon === icon.name ? "border-primary bg-primary/10 scale-105" : "border-muted hover:border-primary/50"
                                )}
                            >
                                <IconComponent className="h-8 w-8" />
                                <span className="text-xs font-medium">{icon.name}</span>
                            </div>
                        )
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-4 pt-4">
                  <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
                  <SubmitButton />
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
