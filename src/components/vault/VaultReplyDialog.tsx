
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useUser } from '@/hooks/use-user';
import { useState, useEffect, useMemo } from 'react';
import type { VaultItem } from '@/lib/types';
import { getVaultItems } from '@/lib/post-service';
import { Input } from '../ui/input';
import { Search } from 'lucide-react';
import Image from 'next/image';
import { ScrollArea } from '../ui/scroll-area';
import { Card } from '../ui/card';

interface VaultReplyDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSelectMedia: (mediaUrl: string) => void;
}

export default function VaultReplyDialog({ isOpen, onOpenChange, onSelectMedia }: VaultReplyDialogProps) {
    const { user } = useUser();
    const [vaultItems, setVaultItems] = useState<VaultItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (user && isOpen) {
            setLoading(true);
            const unsubscribe = getVaultItems(user.uid, (items) => {
                // For replying, we only care about images for now
                setVaultItems(items.filter(item => item.type === 'image'));
                setLoading(false);
            });
            return () => unsubscribe();
        }
    }, [user, isOpen]);

    const filteredItems = useMemo(() => {
        if (!searchTerm) return vaultItems;
        return vaultItems.filter(item => 
            (item.note && item.note.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (item.category && item.category.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [vaultItems, searchTerm]);

    const handleSelect = (item: VaultItem) => {
        onSelectMedia(item.mediaUrl);
        onOpenChange(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Reply with Media from Your Vault</DialogTitle>
                    <DialogDescription>Select an image to add to your reply.</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <div className="relative mb-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            placeholder="Search your vault..." 
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <ScrollArea className="h-96">
                        <div className="grid grid-cols-3 md:grid-cols-4 gap-2 pr-4">
                            {loading ? (
                                <p>Loading vault...</p>
                            ) : filteredItems.length > 0 ? (
                                filteredItems.map(item => (
                                    <button key={item.id} onClick={() => handleSelect(item)} className="w-full">
                                        <Card className="overflow-hidden aspect-square relative group bg-muted hover:ring-2 hover:ring-primary">
                                            <Image src={item.mediaUrl} alt={item.note || "Vault item"} fill className="object-cover" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                                                <p className="text-white text-xs font-semibold truncate" title={item.note}>{item.note}</p>
                                            </div>
                                        </Card>
                                    </button>
                                ))
                            ) : (
                                <p className="col-span-full text-center text-muted-foreground py-16">No images found in your vault.</p>
                            )}
                        </div>
                    </ScrollArea>
                </div>
            </DialogContent>
        </Dialog>
    );
}
