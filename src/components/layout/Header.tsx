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

export default function Header() {
  return (
    <header className="bg-gradient-to-r from-card to-background/50 shadow-lg py-4 px-6 md:px-12 flex justify-between items-center rounded-b-lg border-b border-border">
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
            <span className="text-xs text-accent font-semibold uppercase tracking-wider">Loom Coin</span>
        </div>
      </Link>
      <div className="flex items-center gap-4">
        <nav className="hidden md:flex space-x-4">
            <Link href="/" className="text-sm font-semibold text-gray-300 hover:text-primary transition duration-200">Home</Link>
            <Link href="#" className="text-sm font-semibold text-gray-300 hover:text-primary transition duration-200">Explore</Link>
            <Link href="/wallet" className="text-sm font-semibold text-gray-300 hover:text-primary transition duration-200">Wallet</Link>
        </nav>
        <Notifications />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button className="text-sm font-semibold bg-gradient-to-r from-[hsl(var(--primary-gradient-from))] to-[hsl(var(--primary-gradient-to))] text-primary-foreground px-4 py-2 rounded-full hover:opacity-90 transition duration-200 shadow-neon-primary">Account</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
                <div className="flex items-center gap-2">
                    <Image
                        src={mockUser.profilePicUrl}
                        width={36}
                        height={36}
                        alt="User Avatar"
                        className="rounded-full border-2 border-accent"
                        data-ai-hint={mockUser['data-ai-hint']}
                    />
                    <div>
                        <p>{mockUser.displayName}</p>
                        <p className="text-xs text-muted-foreground">{mockUser.walletAddress}</p>
                    </div>
                </div>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
