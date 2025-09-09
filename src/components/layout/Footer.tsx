
'use client';

import Link from 'next/link';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Globe } from 'lucide-react';
import Image from 'next/image';

export default function Footer() {
  const links = [
    { name: 'About Mnyama', href: '/about' },
    { name: 'Opportunities', href: '/opportunities' },
    { name: 'Privacy Policy', href: '/privacy-policy' },
    { name: 'Terms of Service', href: '/terms-of-service' },
    { name: 'Cookie Policy', href: '/cookie-policy' },
  ];

  return (
    <footer className="bg-background border-t border-border mt-auto">
      <div className="mx-auto max-w-7xl px-6 py-12 md:flex md:items-center md:justify-between lg:px-8">
        <div className="flex justify-center space-x-6 md:order-2">
            {/* Social links can be added here later */}
        </div>
        <div className="mt-8 md:order-2 md:mt-0">
          <div className="flex items-center justify-center space-x-2">
            <Globe className="h-5 w-5 text-muted-foreground" />
            <Select defaultValue="en">
              <SelectTrigger className="w-[120px] h-8 text-xs">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="sw" disabled>Kiswahili</SelectItem>
                <SelectItem value="yo" disabled>Yoruba</SelectItem>
                <SelectItem value="ha" disabled>Hausa</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-8 md:order-1 md:mt-0">
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {links.map((link) => (
              <Link key={link.name} href={link.href} className="text-sm leading-6 text-muted-foreground hover:text-foreground">
                {link.name}
              </Link>
            ))}
          </div>
           <div className="mt-8 flex items-center justify-center space-x-2">
                <Image
                    src="https://i.postimg.cc/bJP0wF8p/Gemini-Generated-Image-zcyovqzcyovqzcyo.png"
                    alt="Mnyama Logo"
                    width={24}
                    height={24}
                    className="rounded-full"
                />
                <p className="text-center text-xs leading-5 text-muted-foreground">
                    &copy; {new Date().getFullYear()} Mnyama. All rights reserved.
                </p>
            </div>
        </div>
      </div>
    </footer>
  );
}
