
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { BarChart, LayoutDashboard, Settings, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { toast } = useToast();

  const handlePlaceholderClick = (e: React.MouseEvent, label: string) => {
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
            const isPlaceholder = item.href !== '/admin';
            return (
                <Link
                    key={item.label}
                    href={item.href}
                    onClick={(e) => isPlaceholder && handlePlaceholderClick(e, item.label)}
                    >
                    <Button
                        variant={pathname === item.href ? 'secondary' : 'ghost'}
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
