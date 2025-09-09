

"use client";

import { useState, useTransition } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, User, Building, ArrowLeft, Info, FileText, Gift, Cake, Sparkles, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createUserProfile, getUserProfileOnce } from '@/lib/user-service';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { cn } from '@/lib/utils';
import { Separator } from '../ui/separator';
import { Card, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';


const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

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


type LoginFormInputs = z.infer<typeof loginSchema>;
type RegisterFormInputs = z.infer<typeof registerSchema>;

const interestsList = [
    { id: 'crypto', label: 'Crypto & Web3', icon: <Sparkles/> },
    { id: 'art', label: 'Art & Music', icon: <Gift/> },
    { id: 'gaming', label: 'Gaming', icon: <Users/> },
    { id: 'lifestyle', label: 'Lifestyle', icon: <Users/> },
    { id: 'tech', label: 'Technology', icon: <Users/> },
    { id: 'sports', label: 'Sports', icon: <Users/> },
];

export default function AuthForm() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  
  const [step, setStep] = useState(0);
  const [isPending, startTransition] = useTransition();


  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  const {
    register: registerRegister,
    handleSubmit: handleRegisterSubmit,
    trigger,
    getValues,
    setValue,
    watch,
    formState: { errors: registerErrors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched'
  });

  const accountType = watch('accountType');
  const dob = watch('dob');

  const onLogin: SubmitHandler<LoginFormInputs> = async (data) => {
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      toast({
        title: 'Login Successful',
        description: 'Welcome back!',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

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
            initialTribeId: data.initialTribeId
        };

        await createUserProfile(user.uid, profileData);

        toast({
            title: 'Registration Successful',
            description: 'Your account has been created.',
        });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Registration Failed',
                description: String(error),
            });
        }
    });
  };

  const nextStep = async () => {
    let fieldsToValidate: (keyof RegisterFormInputs)[] = [];
    if (step === 1) {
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

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const existingProfile = await getUserProfileOnce(user.uid);
      if (!existingProfile) {
        // Here you would redirect to a different part of the form to complete the profile
        // For now, we'll create a basic one.
        await createUserProfile(user.uid, {
            email: user.email!,
            displayName: user.displayName || undefined,
            photoURL: user.photoURL || undefined,
        });
      }
      
       toast({
        title: 'Login Successful',
        description: 'Welcome!',
      });
    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'Google Sign-In Failed',
        description: error.message,
      });
    } finally {
        setIsGoogleLoading(false);
    }
  };
  
  const GoogleSignInButton = () => (
    <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isGoogleLoading || isLoading}>
        {isGoogleLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
            <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 170.8 57.2l-66.8 66.8c-20-14.6-45.3-23.2-73.2-23.2-61.6 0-111.3 50-111.3 111.3s49.7 111.3 111.3 111.3c71.3 0 98.2-48.3 102.3-72.3H248v-85.3h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path>
            </svg>
        )}
        Sign in with Google
    </Button>
  )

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
               <Button onClick={() => setStep(1)} className="w-full" type="button">Continue</Button>
            </div>
        )
      case 1:
        return (
          <div className="space-y-4">
             <div className="space-y-2">
                <Label htmlFor="register-email">Email</Label>
                <Input id="register-email" type="email" placeholder="contact@example.com" {...registerRegister('email')} />
                {registerErrors.email && <p className="text-xs text-destructive">{registerErrors.email.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <Input id="register-password" type="password" {...registerRegister('password')} />
                {registerErrors.password && <p className="text-xs text-destructive">{registerErrors.password.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input id="confirmPassword" type="password" {...registerRegister('confirmPassword')} />
                {registerErrors.confirmPassword && <p className="text-xs text-destructive">{registerErrors.confirmPassword.message}</p>}
            </div>
          </div>
        )
      case 2:
        return (
            <div className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="displayName">{getValues('accountType') === 'brand' ? 'Brand Name' : 'Display Name'}</Label>
                    <Input id="displayName" placeholder={getValues('accountType') === 'brand' ? 'Ministry of Gifting' : 'Alex'} {...registerRegister('displayName')} />
                    {registerErrors.displayName && <p className="text-xs text-destructive">{registerErrors.displayName.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" placeholder="alex_codes" {...registerRegister('username')} />
                    {registerErrors.username && <p className="text-xs text-destructive">{registerErrors.username.message}</p>}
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
                      {registerErrors.dob && <p className="text-xs text-destructive text-center">{registerErrors.dob.message}</p>}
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
                                   {...registerRegister('interests')}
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
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="login">Login</TabsTrigger>
        <TabsTrigger value="register">Sign Up</TabsTrigger>
      </TabsList>
      <TabsContent value="login">
        <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="login-email">Email</Label>
            <Input id="login-email" type="email" placeholder="m@example.com" {...registerLogin('email')} />
            {loginErrors.email && <p className="text-xs text-destructive">{loginErrors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="login-password">Password</Label>
            <Input id="login-password" type="password" {...registerLogin('password')} />
            {loginErrors.password && <p className="text-xs text-destructive">{loginErrors.password.message}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Login
          </Button>
        </form>
         <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
          </div>
        </div>
        <GoogleSignInButton />
      </TabsContent>
      <TabsContent value="register">
        <form onSubmit={handleRegisterSubmit(onRegister)} className="space-y-4 mt-4">
           
           <div className="min-h-[220px]">
             {renderRegisterStep()}
           </div>

           {step > 0 && (
             <>
              <Separator />
               <div className="flex justify-between items-center">
                  <Button variant="ghost" onClick={prevStep} type="button">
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
             </>
           )}
        </form>
         {step === 0 && (
            <>
            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or sign up with</span>
                </div>
            </div>
            <GoogleSignInButton />
            </>
         )}
      </TabsContent>
    </Tabs>
  );
}

    


