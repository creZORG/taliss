
'use client';

import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function SubHeader() {
  return (
    <div className="bg-background border-b border-border px-6 md:px-12 py-3">
      <div className="relative w-full max-w-2xl mx-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search users, posts, topics..." className="pl-9" />
      </div>
    </div>
  );
}
