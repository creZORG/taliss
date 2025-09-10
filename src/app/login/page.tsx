
"use client";

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { useUser } from '@/hooks/use-user';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import LoginForm from '@/components/auth/LoginForm';
import RegisterForm from '@/components/auth/RegisterForm';

export default function LoginPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next');
  const refCode = searchParams.get('ref');
  const [activeTab, setActiveTab] = useState('login');

  useEffect(() => {
    // If loading is finished and there IS a user, redirect
    if (!loading && user) {
      router.push(nextUrl || '/');
    }
  }, [user, loading, router, nextUrl]);


  if (loading || user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }
  
  // Render the login form only if not loading and no user is found
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background px-4">
       <div className="absolute top-8 left-8">
         <Link href="/" className="flex items-center space-x-3">
            <Image
            src="https://i.postimg.cc/bJP0wF8p/Gemini-Generated-Image-zcyovqzcyovqzcyo.png"
            alt="Mnyama Logo"
            width={40}
            height={40}
            className="rounded-full"
            />
            <div className="flex items-baseline space-x-2">
                <h1 className="text-2xl font-bold text-primary">Mnyama</h1>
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
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">Login</TabsTrigger>
                    <TabsTrigger value="register">Sign Up</TabsTrigger>
                </TabsList>
                <TabsContent value="login" className="mt-4">
                    <LoginForm />
                </TabsContent>
                <TabsContent value="register" className="mt-4">
                    <RegisterForm refCode={refCode} />
                </TabsContent>
            </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
