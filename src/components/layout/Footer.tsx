
'use client';

import Link from 'next/link';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Globe, Twitter, Instagram, Linkedin } from 'lucide-react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';

export default function Footer({ lang }: { lang: 'en' | 'sw' | 'es' | 'fr' | 'de' }) {
  const pathname = usePathname();
  const router = useRouter();

  const navigation = {
    company: [
      { name: 'About', href: '/about' },
      { name: 'Opportunities', href: '/opportunities' },
      { name: 'Contact Us', href: '#' },
      { name: 'Advertise on Mnyama', href: '/ad-portal' },
    ],
    discover: [
        { name: 'Quests', href: '/quests' },
        { name: 'Tribes', href: '/discover' },
        { name: 'Badges', href: '/badges' },
    ],
    legal: [
      { name: 'Privacy Policy', href: '/privacy-policy' },
      { name: 'Terms of Service', href: '/terms-of-service' },
      { name: 'Cookie Policy', href: '/cookie-policy' },
    ],
  }

  const handleLangChange = (newLang: string) => {
    const segments = pathname.split('/').filter(Boolean);
    const currentLang = i18n.locales.find(locale => locale === segments[0]);

    if (currentLang) {
        segments[0] = newLang;
    } else {
        segments.unshift(newLang);
    }
    
    router.push(`/${segments.join('/')}`);
  }
  
  const i18n = {
    locales: ['en', 'sw', 'es', 'fr', 'de'],
    defaultLocale: 'en',
  };


  return (
    <footer className="bg-background border-t border-border" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="mx-auto max-w-7xl px-6 pb-8 pt-16 sm:pt-24 lg:px-8 lg:pt-32">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="space-y-8">
             <Link href="/" className="flex items-center space-x-3">
                <Image
                    src="https://i.postimg.cc/bJP0wF8p/Gemini-Generated-Image-zcyovqzcyovqzcyo.png"
                    alt="Mnyama Logo"
                    width={40}
                    height={40}
                    className="rounded-full"
                />
                 <h1 className="text-2xl font-bold text-primary">Mnyama</h1>
            </Link>
            <p className="text-sm leading-6 text-muted-foreground">
              A social gifting platform for creators and communities.
            </p>
            <div className="flex space-x-6">
                <a href="#" className="text-muted-foreground hover:text-foreground">
                    <Twitter className="h-6 w-6" />
                </a>
                 <a href="#" className="text-muted-foreground hover:text-foreground">
                    <Instagram className="h-6 w-6" />
                </a>
                 <a href="#" className="text-muted-foreground hover:text-foreground">
                    <Linkedin className="h-6 w-6" />
                </a>
            </div>
          </div>
          <div className="mt-16 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold leading-6 text-foreground">Company</h3>
                <ul role="list" className="mt-6 space-y-4">
                  {navigation.company.map((item) => (
                    <li key={item.name}>
                      <a href={item.href} className="text-sm leading-6 text-muted-foreground hover:text-foreground">
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-10 md:mt-0">
                <h3 className="text-sm font-semibold leading-6 text-foreground">Discover</h3>
                <ul role="list" className="mt-6 space-y-4">
                  {navigation.discover.map((item) => (
                    <li key={item.name}>
                      <a href={item.href} className="text-sm leading-6 text-muted-foreground hover:text-foreground">
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-semibold leading-6 text-foreground">Legal</h3>
                <ul role="list" className="mt-6 space-y-4">
                  {navigation.legal.map((item) => (
                    <li key={item.name}>
                      <a href={item.href} className="text-sm leading-6 text-muted-foreground hover:text-foreground">
                        {item.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-16 border-t border-border pt-8 sm:mt-20 lg:mt-24 flex flex-col sm:flex-row-reverse justify-between items-center gap-4">
           <div className="flex items-center justify-center space-x-2">
                <Globe className="h-5 w-5 text-muted-foreground" />
                <Select defaultValue={lang} onValueChange={handleLangChange}>
                <SelectTrigger className="w-[120px] h-8 text-xs">
                    <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="sw">Kiswahili</SelectItem>
                    <SelectItem value="es">Español</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="de">Deutsch</SelectItem>
                    <SelectItem value="yo" disabled>Yoruba</SelectItem>
                    <SelectItem value="ha" disabled>Hausa</SelectItem>
                </SelectContent>
                </Select>
            </div>
          <p className="text-xs leading-5 text-muted-foreground text-center sm:text-left">
            &copy; {new Date().getFullYear()} Mnyama. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
