import AuthForm from '@/components/auth/AuthForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';

export default function LoginPage() {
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
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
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
