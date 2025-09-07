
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
import { mockUser } from '@/lib/mock-data';
import Notifications from '../notifications/Notifications';
import { Input } from '../ui/input';
import { Search } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';

export default function Header() {
  const [user] = useAuthState(auth);

  if (!user) {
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
      
      <div className="relative flex-1 max-w-xs lg:max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search users, posts..." className="pl-9" />
      </div>

      <div className="flex items-center gap-4">
        <Notifications />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
                <Image
                    src={mockUser.profilePicUrl}
                    width={36}
                    height={36}
                    alt="User Avatar"
                    className="rounded-full border-2 border-accent"
                    data-ai-hint={mockUser['data-ai-hint']}
                />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{mockUser.displayName}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <Link href={`/profile/${mockUser.username}`}>
                <DropdownMenuItem>Profile</DropdownMenuItem>
            </Link>
             <Link href="/wallet">
                <DropdownMenuItem>Wallet</DropdownMenuItem>
            </Link>
             <Link href="/badges">
                <DropdownMenuItem>Badge Centre</DropdownMenuItem>
            </Link>
             <Link href={`/profile/${mockUser.username}?tab=settings`}>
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
