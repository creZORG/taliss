
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { UserProvider } from '@/hooks/use-user.tsx';
import { Playfair_Display, PT_Sans } from 'next/font/google';
import CreatePostButton from '@/components/post/CreatePostButton';
import Footer from '@/components/layout/Footer';
import { SidebarProvider } from '@/components/ui/sidebar';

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
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: 'en' | 'sw' | 'es' | 'fr' | 'de' };
}>) {
  return (
    <html lang={params.lang} suppressHydrationWarning className={`${playfair.variable} ${ptSans.variable}`}>
      <head/>
      <body className="antialiased flex flex-col min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SidebarProvider>
            <UserProvider>
                <div className="flex-grow">
                  {children}
                </div>
                <Toaster />
                <CreatePostButton />
            </UserProvider>
          </SidebarProvider>
        </ThemeProvider>
        <Footer lang={params.lang} />
      </body>
    </html>
  );
}
