
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { UserProvider } from '@/hooks/use-user.tsx';
import { Playfair_Display, PT_Sans } from 'next/font/google';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Mnyama',
  description: 'A social gifting platform.',
};

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
});

const ptSans = PT_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-pt-sans',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${playfair.variable} ${ptSans.variable}`}>
      <head/>
      <body className="antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <UserProvider>
                {children}
                <Toaster />
                <Button asChild className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-20" size="icon">
                    <Link href="/create-post">
                        <Plus className="h-8 w-8" />
                        <span className="sr-only">Create Post</span>
                    </Link>
                </Button>
            </UserProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
