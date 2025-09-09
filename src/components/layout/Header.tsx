
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Image from 'next/image';
import Notifications from '../notifications/Notifications';
import { Input } from '../ui/input';
import { Compass, Search } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { useUser } from '@/hooks/use-user';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Skeleton } from '../ui/skeleton';
import ThemeToggle from '../theme/ThemeToggle';


export default function Header() {
  const { user, profile, loading } = useUser();

  const renderLeftSection = () => (
    <Link href="/" className="flex items-center space-x-3">
      <Image
        src="https://i.postimg.cc/bJP0wF8p/Gemini-Generated-Image-zcyovqzcyovqzcyo.png"
        alt="GiftChain Logo"
        width={40}
        height={40}
        className="rounded-full"
      />
      <div className="hidden items-baseline space-x-2 sm:flex">
          <h1 className="text-2xl font-bold text-primary">GiftChain</h1>
      </div>
    </Link>
  );

  const renderUserMenu = () => {
    if (loading) {
      return <Skeleton className="h-9 w-9 rounded-full" />;
    }
    
    if (user && profile) {
       return (
         <Button variant="ghost" size="icon" className="rounded-full" onClick={() => auth.signOut()}>Logout</Button>
      );
    }

    return (
       <Button asChild>
          <Link href="/login">Login</Link>
      </Button>
    )
  }

  return (
    <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm shadow-sm py-3 px-6 md:px-12 flex justify-between items-center border-b border-border">
      <div className="flex items-center gap-4">
        {renderLeftSection()}
      </div>
      
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {!loading && user && <Notifications />}
        {renderUserMenu()}
      </div>
    </header>
  );
}
