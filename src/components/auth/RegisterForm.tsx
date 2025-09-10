
"use client";

import { useState, useTransition } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User, Building, ArrowLeft, Info, FileText, Gift, Cake, Sparkles, Users } from 'lucide-react';
import { createUserProfile, getUserProfileOnce } from '@/lib/user-service';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { cn } from '@/lib/utils';
import { Separator } from '../ui/separator';
import { Card, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';


const registerSchema = z.object({
  accountType: z.enum(['personal', 'brand']),
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  confirmPassword: z.string(),
  displayName: z.string().min(3, { message: 'Display name must be at least 3 characters' }),
  username: z.string().min(1, { message: 'Username is required' }),
  dob: z.date({
    required_error: "A date of birth is required.",
  }),
  interests: z.array(z.string()).optional(),
  initialTribeId: z.string().optional(),
  referredBy: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
}).refine((data) => {
    if (data.accountType === 'brand') {
        return /^[a-zA-Z0-9_]{3,15}$/.test(data.username);
    }
    return /^[a-zA-Z0-9_]{5,15}$/.test(data.username)
}, {
    message: "Username must be 5-15 characters long and can only contain letters, numbers, and underscores. Brand usernames can be 3-15 characters.",
    path: ['username'],
});


type RegisterFormInputs = z.infer<typeof registerSchema>;

const interestsList = [
    { id: 'crypto', label: 'Crypto & Web3', icon: <Sparkles/> },
    { id: 'art', label: 'Art & Music', icon: <Gift/> },
    { id: 'gaming', label: 'Gaming', icon: <Users/> },
    { id: 'lifestyle', label: 'Lifestyle', icon: <Users/> },
    { id: 'tech', label: 'Technology', icon: <Users/> },
    { id: 'sports', label: 'Sports', icon: <Users/> },
];

export default function RegisterForm({ refCode }: { refCode: string | null }) {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
        accountType: 'personal',
        referredBy: refCode || undefined,
    }
  });

  const accountType = watch('accountType');
  const dob = watch('dob');

  const onRegister: SubmitHandler<RegisterFormInputs> = async (data) => {
    startTransition(async () => {
        try {
        const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
        const user = userCredential.user;

        const profileData = {
            email: data.email,
            displayName: data.displayName,
            username: data.username,
            accountType: data.accountType,
            dob: data.dob,
            interests: data.interests,
            initialTribeId: data.initialTribeId,
            referredBy: data.referredBy,
        };

        await createUserProfile(user.uid, profileData);

        toast({
            title: 'Registration Successful',
            description: 'Your account has been created. Please log in.',
        });
        // You can switch the parent tab to 'login' here if needed
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Registration Failed',
                description: String(error.message || error),
            });
        }
    });
  };

  const nextStep = async () => {
    let fieldsToValidate: (keyof RegisterFormInputs)[] = [];
    if (step === 0) {
        // No validation needed for first step
    } else if (step === 1) {
        fieldsToValidate = ['email', 'password', 'confirmPassword'];
    } else if (step === 2) {
        fieldsToValidate = ['displayName', 'username'];
    } else if (step === 3) {
        fieldsToValidate = ['dob'];
    }
    
    const isValid = await trigger(fieldsToValidate);

    if (isValid) {
      if (step === 1 && getValues('accountType') === 'brand' && !getValues('email').endsWith('.com') && !getValues('email').endsWith('.org')) {
        toast({ title: 'Invalid Email', description: 'Brand accounts must use a .com or .org email.', variant: 'destructive'});
        return;
      }
      setStep(s => s + 1);
    }
  };

  const prevStep = () => {
    setStep(s => s - 1);
  }

  const renderRegisterStep = () => {
    switch(step) {
      case 0:
        return (
           <div className="space-y-4 text-center">
              <CardHeader className="p-0">
                <CardTitle className="text-2xl">Join the Mnyama World</CardTitle>
                <CardDescription>First, choose your account type.</CardDescription>
              </CardHeader>
              <RadioGroup 
                defaultValue="personal" 
                onValueChange={(value) => setValue('accountType', value as 'personal' | 'brand')}
                className="grid grid-cols-2 gap-4 pt-4"
              >
                  <RadioGroupItem value="personal" id="personal" className="sr-only" />
                  <Label htmlFor="personal" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer [&:has([data-state=checked])]:border-primary">
                      <User className="mb-3 h-6 w-6" />
                      <span className="font-bold">Personal</span>
                      <span className="text-xs text-muted-foreground mt-1">For creators, enthusiasts, and individuals.</span>
                  </Label>
                  <RadioGroupItem value="brand" id="brand" className="sr-only" />
                  <Label htmlFor="brand" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer [&:has([data-state=checked])]:border-primary">
                      <Building className="mb-3 h-6 w-6" />
                       <span className="font-bold">Brand/Org</span>
                       <span className="text-xs text-muted-foreground mt-1">For businesses, organizations, and public figures.</span>
                  </Label>
              </RadioGroup>
            </div>
        )
      case 1:
        return (
          <div className="space-y-4">
             <div className="space-y-2">
                <Label htmlFor="register-email">Email</Label>
                <Input id="register-email" type="email" placeholder="contact@example.com" {...register('email')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <Input id="register-password" type="password" {...register('password')} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input id="confirmPassword" type="password" {...register('confirmPassword')} />
                {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}
            </div>
          </div>
        )
      case 2:
        return (
            <div className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="displayName">{getValues('accountType') === 'brand' ? 'Brand Name' : 'Display Name'}</Label>
                    <Input id="displayName" placeholder={getValues('accountType') === 'brand' ? 'Ministry of Gifting' : 'Alex'} {...register('displayName')} />
                    {errors.displayName && <p className="text-xs text-destructive">{errors.displayName.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" placeholder="alex_codes" {...register('username')} />
                    {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
                     <div className="flex items-start gap-2 p-2 mt-1 bg-secondary rounded-md text-xs text-muted-foreground">
                        <Info className="h-5 w-5 shrink-0 mt-0.5" />
                        { getValues('accountType') === 'brand' 
                            ? "Your username will be your official handle. It must match your social media presence. You'll be able to link your accounts after verification."
                            : "This is your unique handle. It can only contain letters, numbers, and underscores."
                        }
                    </div>
                </div>
            </div>
        )
        case 3:
            return (
                <div className="space-y-4">
                     <CardHeader className="p-0 text-center">
                        <CardTitle className="text-2xl">When's your birthday?</CardTitle>
                        <CardDescription>This information will not be public.</CardDescription>
                    </CardHeader>
                     <div className="flex justify-center pt-4">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                type="button"
                                variant={"outline"}
                                className={cn(
                                    "w-[280px] justify-start text-left font-normal",
                                    !dob && "text-muted-foreground"
                                )}
                                >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dob ? format(dob, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                mode="single"
                                selected={dob}
                                onSelect={(date) => setValue('dob', date as Date)}
                                initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                     </div>
                      {errors.dob && <p className="text-xs text-destructive text-center">{errors.dob.message}</p>}
                </div>
            )
        case 4:
            return (
                 <div className="space-y-4">
                     <CardHeader className="p-0 text-center">
                        <CardTitle className="text-2xl">What are you interested in?</CardTitle>
                        <CardDescription>Select a few topics to personalize your feed.</CardDescription>
                    </CardHeader>
                    <div className="grid grid-cols-2 gap-4 pt-4">
                        {interestsList.map((interest) => (
                           <div key={interest.id} className="relative">
                               <input
                                   type="checkbox"
                                   id={`interest-${interest.id}`}
                                   value={interest.id}
                                   className="sr-only peer"
                                   {...register('interests')}
                               />
                               <Label htmlFor={`interest-${interest.id}`} className="flex items-center gap-3 p-4 rounded-lg border-2 border-muted cursor-pointer transition-colors peer-checked:border-primary peer-checked:bg-primary/10">
                                   {interest.icon}
                                   <span className="font-semibold">{interest.label}</span>
                               </Label>
                           </div>
                        ))}
                    </div>
                 </div>
            )
      default:
        return null;
    }
  }

  const isFinalStep = step === 4;

  return (
    <form onSubmit={handleSubmit(onRegister)} className="space-y-4">
        <input type="hidden" {...register('referredBy')} />
        <div className="min-h-[220px]">
            {renderRegisterStep()}
        </div>
        <Separator />
        <div className="flex justify-between items-center">
            <Button variant="ghost" onClick={prevStep} type="button" disabled={step === 0}>
                <ArrowLeft className="mr-2" /> Back
            </Button>
            {isFinalStep ? (
                <Button type="submit" disabled={isPending}>
                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Account
                </Button>
            ) : (
                <Button onClick={nextStep} type="button">Continue</Button>
            )}
        </div>
    </form>
  );
}
