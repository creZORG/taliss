
'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import { Loader2, PlusCircle, Globe, Lock, Swords, Info, ArrowLeft, Flame, Eye } from 'lucide-react';
import Header from '@/components/layout/Header';
import { useRouter } from 'next/navigation';
import { handleCreateTribe } from '@/app/actions';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';
import { Rocket, Gem, Leaf, Shield, Users } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

const emblems = [
    { name: 'Rocket', component: Rocket },
    { name: 'Gem', component: Gem },
    { name: 'Leaf', component: Leaf },
    { name: 'Shield', component: Shield },
    { name: 'Swords', component: Swords },
    { name: 'Users', component: Users },
];

const totems = [
    { name: 'Lion', icon: '🦁' },
    { name: 'Eagle', icon: '🦅' },
    { name: 'Drum', icon: '🥁' },
    { name: 'Flame', icon: '🔥' },
    { name: 'Tree', icon: '🌳' },
    { name: 'Ankh', icon: '☥' },
];

const categories = ["Art & Music", "Crypto & Web3", "Gaming", "Sports", "Lifestyle", "Technology", "Other"];

const initialState = {
  message: null,
  error: null,
};

function SubmitButton({ disabled, currentStep }: { disabled: boolean, currentStep: number }) {
  const { pending } = useFormStatus();
  
  if (currentStep !== 3) return null;

  return (
    <Button type="submit" disabled={pending || disabled} size="lg">
      {pending ? <Loader2 className="animate-spin" /> : <Flame />}
      {pending ? 'Founding...' : 'Found the Tribe'}
    </Button>
  );
}

export default function CreateTribePage() {
  const [state, formAction] = useActionState(handleCreateTribe, initialState);
  const { toast } = useToast();
  const router = useRouter();
  const { user, loading } = useUser();
  const formRef = useRef<HTMLFormElement>(null);
  
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
      name: '',
      motto: '',
      emblem: emblems[0].name,
      bannerUrl: '',
      totemIcon: totems[0].icon,
      privacy: 'public',
      rules: '',
      category: categories[0]
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | { name: string, value: string }) => {
    const { name, value } = 'target' in e ? e.target : e;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const totalSteps = 4;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  useEffect(() => {
    if (state.message) {
      toast({
        title: 'Tribe Founded!',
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
    router.push('/login');
    return null;
  }

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, totalSteps - 1));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const renderStep = () => {
    switch(currentStep) {
        case 0:
            return (
                <div className="text-center p-8 space-y-4">
                    <h1 className="text-3xl font-bold font-headline">Found a New Tribe</h1>
                    <p className="text-lg text-muted-foreground max-w-md mx-auto">You are about to found a new Tribe. Lead your people, grow your treasury, and rise in the Mnyama world.</p>
                </div>
            )
        case 1:
            return (
                <div className="space-y-6">
                     <div>
                        <CardTitle className="text-xl mb-2">Tribe Identity</CardTitle>
                        <CardDescription>Give your tribe a unique name, motto, and visual identity.</CardDescription>
                     </div>
                    <div className="space-y-2">
                      <Label htmlFor="name">Tribe Name</Label>
                      <Input id="name" name="name" placeholder="Umoja, Simba, Nyota" required value={formData.name} onChange={handleInputChange}/>
                    </div>
                     <div className="space-y-2">
                      <Label htmlFor="motto">Tribe Motto</Label>
                      <Input id="motto" name="motto" placeholder="Unity through Gifting & Culture" required value={formData.motto} onChange={handleInputChange}/>
                    </div>
                     <div className="space-y-2">
                      <Label>Emblem (Logo)</Label>
                      <input type="hidden" name="emblem" value={formData.emblem} />
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {emblems.map((icon) => {
                            const IconComponent = icon.component;
                            return (
                                 <div 
                                    key={icon.name} 
                                    onClick={() => handleInputChange({name: 'emblem', value: icon.name})}
                                    className={cn(
                                        "flex flex-col items-center justify-center gap-1 p-3 border-2 rounded-lg cursor-pointer transition-all h-20",
                                        formData.emblem === icon.name ? "border-primary bg-primary/10 scale-105" : "border-muted hover:border-primary/50"
                                    )}
                                >
                                    <IconComponent className="h-6 w-6" />
                                    <span className="text-xs font-medium">{icon.name}</span>
                                </div>
                            )
                        })}
                      </div>
                    </div>
                     <div className="space-y-2">
                      <Label>Totem Symbol</Label>
                      <input type="hidden" name="totemIcon" value={formData.totemIcon} />
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {totems.map((totem) => {
                            return (
                                 <div 
                                    key={totem.name} 
                                    onClick={() => handleInputChange({name: 'totemIcon', value: totem.icon})}
                                    className={cn(
                                        "flex flex-col items-center justify-center gap-1 p-3 border-2 rounded-lg cursor-pointer transition-all h-20",
                                        formData.totemIcon === totem.icon ? "border-primary bg-primary/10 scale-105" : "border-muted hover:border-primary/50"
                                    )}
                                >
                                    <span className="text-3xl">{totem.icon}</span>
                                    <span className="text-xs font-medium">{totem.name}</span>
                                </div>
                            )
                        })}
                      </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bannerUrl">Banner Image URL (Optional)</Label>
                        <Input id="bannerUrl" name="bannerUrl" placeholder="https://example.com/banner.png" value={formData.bannerUrl} onChange={handleInputChange}/>
                    </div>
                </div>
            )
        case 2:
            return (
                 <div className="space-y-6">
                    <div>
                        <CardTitle className="text-xl mb-2">Structure & Rules</CardTitle>
                        <CardDescription>Define how your tribe operates and its founding principles.</CardDescription>
                     </div>
                    <div className="space-y-3">
                        <Label>Tribe Type</Label>
                        <RadioGroup value={formData.privacy} onValueChange={(value) => handleInputChange({name: 'privacy', value})} name="privacy" className="grid grid-cols-2 gap-4">
                            <RadioGroupItem value="public" id="public" className="sr-only" />
                            <Label htmlFor="public" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer [&:has([data-state=checked])]:border-primary">
                                <Globe className="mb-3 h-6 w-6" />
                                <span className="font-bold">Open</span>
                                <span className="text-xs text-muted-foreground">Anyone can join.</span>
                            </Label>
                            <RadioGroupItem value="private" id="private" className="sr-only" />
                            <Label htmlFor="private" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer [&:has([data-state=checked])]:border-primary">
                                <Lock className="mb-3 h-6 w-6" />
                                <span className="font-bold">Invite-only</span>
                                <span className="text-xs text-muted-foreground">Council approval needed.</span>
                            </Label>
                        </RadioGroup>
                    </div>
                    <div className="space-y-2">
                        <Label>Category</Label>
                         <Select name="category" required value={formData.category} onValueChange={(value) => handleInputChange({name: 'category', value})}>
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
                    <div className="space-y-2">
                      <Label htmlFor="rules">Founding Principles (Rules)</Label>
                      <Textarea id="rules" name="rules" placeholder="1. Respect all members..." required className="min-h-[150px]" value={formData.rules} onChange={handleInputChange} />
                    </div>
                </div>
            )
        case 3:
            const EmblemComponent = emblems.find(e => e.name === formData.emblem)?.component || Rocket;
            return (
                 <div className="space-y-6 text-center">
                     <div>
                        <CardTitle className="text-xl mb-2 flex items-center justify-center gap-2"><Eye/> Preview & Confirm</CardTitle>
                        <CardDescription>This is how your tribe will appear. Are you ready to lead?</CardDescription>
                     </div>
                     <Card className="w-full max-w-lg mx-auto text-left overflow-hidden">
                        <div className="h-24 bg-secondary" style={{backgroundImage: `url(${formData.bannerUrl})`, backgroundSize: 'cover', backgroundPosition: 'center'}}></div>
                        <CardContent className="p-4 relative">
                            <div className="flex items-end gap-4 -mt-12">
                                <div className="p-2 bg-background rounded-full border-4 border-background">
                                    <div className="w-20 h-20 bg-card rounded-full flex items-center justify-center border">
                                        <EmblemComponent className="w-10 h-10 text-primary" />
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold">{formData.name || "Tribe Name"}</h3>
                                    <p className="text-muted-foreground text-sm">{formData.motto || "Tribe Motto"}</p>
                                </div>
                            </div>
                        </CardContent>
                     </Card>
                     <p className="text-sm text-muted-foreground">Once founded, your tribe enters the world of Mnyama.</p>
                </div>
            )
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto w-full max-w-2xl">
          <Card>
            <CardHeader>
                <Progress value={progress} className="mb-4" />
            </CardHeader>
            <CardContent>
              <form ref={formRef} action={formAction} className="space-y-8">
                <input type="hidden" name="uid" value={user.uid} />
                {Object.entries(formData).map(([key, value]) => (
                    <input key={key} type="hidden" name={key} value={value} />
                ))}

                <div className="min-h-[350px]">
                    {renderStep()}
                </div>
                
                <div className="flex justify-between items-center gap-4 pt-4 border-t">
                  <Button variant="outline" type="button" onClick={prevStep} disabled={currentStep === 0}>
                    <ArrowLeft className="mr-2"/>
                    Back
                  </Button>
                  
                   {currentStep < totalSteps - 1 && (
                     <Button type="button" onClick={nextStep} size="lg">
                        Continue
                     </Button>
                   )}

                  <SubmitButton disabled={false} currentStep={currentStep} />
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
