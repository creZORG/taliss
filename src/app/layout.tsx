
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { UserProvider } from '@/hooks/use-user.tsx';
import { Playfair_Display, PT_Sans } from 'next/font/google';
import Footer from '@/components/layout/Footer';
import { SidebarProvider } from '@/components/ui/sidebar';
import RightSidebar from '@/components/layout/RightSidebar';
import LeftSidebar from '@/components/layout/LeftSidebar';
import BottomNavbar from '@/components/layout/BottomNavbar';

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
      <body className="antialiased flex flex-col min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SidebarProvider>
            <UserProvider>
                <div className="flex-grow flex flex-1">
                  <LeftSidebar />
                  <main className="flex-1 md:pr-48 pb-16 lg:pb-0">
                    {children}
                  </main>
                  <RightSidebar />
                </div>
                <Toaster />
                <BottomNavbar />
            </UserProvider>
          </SidebarProvider>
        </ThemeProvider>
        <Footer />
      </body>
    </html>
  );
}
