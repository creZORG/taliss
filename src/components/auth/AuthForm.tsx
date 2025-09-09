

"use client";

import { useState } from 'react';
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
import { Loader2, User, Building } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createUserProfile, getUserProfileOnce } from '@/lib/user-service';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { cn } from '@/lib/utils';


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
  username: z.string().min(1, { message: 'Username is required' }).optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});


type LoginFormInputs = z.infer<typeof loginSchema>;
type RegisterFormInputs = z.infer<typeof registerSchema>;

export default function AuthForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  const [accountType, setAccountType] = useState<'personal' | 'brand'>('personal');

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
    setError: setRegisterError,
    formState: { errors: registerErrors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
  });

  const onLogin: SubmitHandler<LoginFormInputs> = async (data) => {
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      toast({
        title: 'Login Successful',
        description: 'Welcome back!',
      });
      // No immediate redirect, useUser hook will handle it after session is set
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
    setIsLoading(true);

    if (data.accountType === 'personal' && data.username && data.username.length <= 4) {
        setRegisterError("username", {
            type: "manual",
            message: "Usernames with 4 characters or less are reserved for brands. If you are a brand, please contact us with your verified social media handle.",
        });
        setIsLoading(false);
        return;
    }
    
    if (data.accountType === 'brand' && !data.email.endsWith('.com') && !data.email.endsWith('.org')) {
        setRegisterError("email", {
            type: "manual",
            message: "Brand accounts require a .com or .org email for verification.",
        });
        setIsLoading(false);
        return;
    }


    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      const profileData = {
        email: data.email,
        displayName: data.displayName,
        username: data.accountType === 'personal' ? data.username : '', // Brand accounts don't have a username handle
        accountType: data.accountType,
      };

      // Create user profile in Firestore and wait for it to complete
      await createUserProfile(user.uid, profileData);

      toast({
        title: 'Registration Successful',
        description: 'Your account has been created.',
      });
      // No immediate redirect, useUser hook will handle it
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if profile exists, if not, create it and wait
      const existingProfile = await getUserProfileOnce(user.uid);
      if (!existingProfile) {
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
      // No immediate redirect, useUser hook handles it.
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
            <div className="space-y-3">
                <Label>Account Type</Label>
                 <input type="hidden" value={accountType} {...registerRegister('accountType')} />
                <RadioGroup value={accountType} onValueChange={(v) => setAccountType(v as 'personal' | 'brand')} className="grid grid-cols-2 gap-4">
                    <RadioGroupItem value="personal" id="personal" className="sr-only" />
                    <Label htmlFor="personal" className={cn("flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer", accountType === 'personal' && 'border-primary')}>
                        <User className="mb-3 h-6 w-6" />
                        Personal
                    </Label>
                    <RadioGroupItem value="brand" id="brand" className="sr-only" />
                    <Label htmlFor="brand" className={cn("flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer", accountType === 'brand' && 'border-primary')}>
                        <Building className="mb-3 h-6 w-6" />
                        Brand/Org
                    </Label>
                </RadioGroup>
            </div>
           <div className="space-y-2">
            <Label htmlFor="displayName">{accountType === 'brand' ? 'Brand Name' : 'Display Name'}</Label>
            <Input id="displayName" placeholder={accountType === 'brand' ? 'Ministry of Gifting' : 'Alex'} {...registerRegister('displayName')} />
             {registerErrors.displayName && <p className="text-xs text-destructive">{registerErrors.displayName.message}</p>}
          </div>
          {accountType === 'personal' && (
            <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" placeholder="alex_codes" {...registerRegister('username')} />
                {registerErrors.username && <p className="text-xs text-destructive">{registerErrors.username.message}</p>}
            </div>
           )}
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
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Account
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
    </Tabs>
  );
}
