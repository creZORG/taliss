
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Search } from 'lucide-react';
import Header from '@/components/layout/Header';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 flex-col items-center justify-center bg-background px-4 text-center">
        <div className="flex flex-col items-center gap-4">
            <Search className="h-24 w-24 text-primary" />
            <h1 className="text-6xl font-bold font-headline">404</h1>
            <h2 className="text-2xl font-semibold">Page Not Found</h2>
            <p className="max-w-md text-muted-foreground">
            Oops! The page you're looking for doesn't seem to exist. It might have been moved, deleted, or maybe you just mistyped the URL.
            </p>
            <Button asChild className="mt-4">
            <Link href="/">Go Back Home</Link>
            </Button>
        </div>
        </main>
    </div>
  );
}
