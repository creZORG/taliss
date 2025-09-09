
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AuthForm from '@/components/auth/AuthForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import { Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { user, loading } = useUser();
  const router = useRouter();

  // The redirection logic is now handled by the useUser hook.
  // This useEffect is kept to handle the initial loading state display.

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }
  
  // If the user object is present after loading, it means redirection is in progress.
  // Render nothing to avoid a flash of the login page.
  if(user) {
    return null;
  }

  // Render the login form if user is not logged in
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background px-4">
       <div className="absolute top-8 left-8">
         <Link href="/" className="flex items-center space-x-3">
            <Image
            src="https://i.postimg.cc/bJP0wF8p/Gemini-Generated-Image-zcyovqzcyovqzcyo.png"
            alt="GiftChain Logo"
            width={40}
            height={40}
            className="rounded-full"
            />
            <div className="flex items-baseline space-x-2">
                <h1 className="text-2xl font-bold text-primary">GiftChain</h1>
            </div>
      </Link>
       </div>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Welcome</CardTitle>
          <CardDescription>
            Sign in or create an account to join the community.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AuthForm />
        </CardContent>
      </Card>
    </div>
  );
}
