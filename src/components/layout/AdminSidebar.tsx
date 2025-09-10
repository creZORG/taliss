
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { BarChart, LayoutDashboard, Settings, Users, Fuel, Award } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/crypto', label: 'Crypto', icon: Fuel },
  { href: '/admin/quests', label: 'Quests', icon: Award },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { toast } = useToast();

  const handlePlaceholderClick = (e: React.MouseEvent, label: string, href: string) => {
    // Allow navigation to enabled pages
    if (['/admin', '/admin/crypto', '/admin/users', '/admin/quests'].includes(href)) {
        return;
    }
    e.preventDefault();
    toast({
        title: "Coming Soon!",
        description: `The ${label} page is under construction.`
    })
  }

  return (
    <nav className="w-64 border-r bg-background flex flex-col p-4">
      <div className="flex flex-col space-y-2">
        {navItems.map((item) => {
            const isPlaceholder = !['/admin', '/admin/crypto', '/admin/users', '/admin/quests'].includes(item.href);
            return (
                <Link
                    key={item.label}
                    href={item.href}
                    onClick={(e) => isPlaceholder && handlePlaceholderClick(e, item.label, item.href)}
                    >
                    <Button
                        variant={pathname.startsWith(item.href) && (item.href !== '/admin' || pathname === '/admin') ? 'secondary' : 'ghost'}
                        className="w-full justify-start"
                    >
                        <item.icon className="mr-2 h-4 w-4" />
                        {item.label}
                    </Button>
                </Link>
            )
        })}
      </div>
    </nav>
  );
}

    