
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
import { Search } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { useUser } from '@/hooks/use-user';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Skeleton } from '../ui/skeleton';
import ThemeToggle from '../theme/ThemeToggle';


export default function Header() {
  const { user, profile, loading } = useUser();

  if (loading) {
    return (
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm shadow-sm py-3 px-6 md:px-12 flex justify-between items-center border-b border-border">
         <Link href="/" className="flex items-center space-x-3">
          <Image
            src="https://i.postimg.cc/bJP0wF8p/Gemini-Generated-Image-zcyovqzcyovqzcyo.png"
            alt="Mnyama Logo"
            width={40}
            height={40}
            className="rounded-full"
          />
           <div className="hidden items-baseline space-x-2 sm:flex">
              <h1 className="text-2xl font-bold text-primary">Mnyama</h1>
          </div>
        </Link>
        <div className="flex items-center gap-4">
            <Skeleton className="h-9 w-24 rounded-md" />
            <Skeleton className="h-9 w-9 rounded-full" />
        </div>
      </header>
    )
  }

  if (!user || !profile) {
    return (
       <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm shadow-sm py-3 px-6 md:px-12 flex justify-between items-center border-b border-border">
         <Link href="/" className="flex items-center space-x-3">
          <Image
            src="https://i.postimg.cc/bJP0wF8p/Gemini-Generated-Image-zcyovqzcyovqzcyo.png"
            alt="Mnyama Logo"
            width={40}
            height={40}
            className="rounded-full"
          />
          <div className="hidden items-baseline space-x-2 sm:flex">
              <h1 className="text-2xl font-bold text-primary">Mnyama</h1>
          </div>
        </Link>
         <Button asChild>
            <Link href="/login">Login</Link>
          </Button>
       </header>
    )
  }

  const userInitial = profile.displayName ? profile.displayName.charAt(0) : (profile.email ? profile.email.charAt(0).toUpperCase() : '?');
  const profilePic = profile.photoURL || `https://placehold.co/100x100/374151/FFFFFF?text=${userInitial}`;

  return (
    <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm shadow-sm py-3 px-6 md:px-12 flex justify-between items-center border-b border-border">
      <Link href="/" className="flex items-center space-x-3">
        <Image
          src="https://i.postimg.cc/bJP0wF8p/Gemini-Generated-Image-zcyovqzcyovqzcyo.png"
          alt="Mnyama Logo"
          width={40}
          height={40}
          className="rounded-full"
        />
        <div className="hidden items-baseline space-x-2 sm:flex">
            <h1 className="text-2xl font-bold text-primary">Mnyama</h1>
        </div>
      </Link>
      
      <div className="flex-1 flex justify-center px-4">
        <div className="relative w-full max-w-xs lg:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search users, posts..." className="pl-9" />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <ThemeToggle />
        <Notifications />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar className="h-9 w-9 border-2 border-accent">
                    <AvatarImage src={profilePic} alt={profile.displayName || 'User Avatar'} />
                    <AvatarFallback>{userInitial}</AvatarFallback>
                </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{profile.displayName || 'My Account'}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <Link href={`/profile/${profile.username}`}>
                <DropdownMenuItem>Profile</DropdownMenuItem>
            </Link>
             <Link href="/wallet">
                <DropdownMenuItem>Wallet</DropdownMenuItem>
            </Link>
             <Link href="/quests">
                <DropdownMenuItem>Quests</DropdownMenuItem>
            </Link>
             <Link href="/badges">
                <DropdownMenuItem>Badge Centre</DropdownMenuItem>
            </Link>
             <Link href={`/profile/${profile.username}?tab=settings`}>
                <DropdownMenuItem>Settings</DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => auth.signOut()}>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
