
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useUser } from '@/hooks/use-user';
import { useState, useEffect, useActionState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Save, Tag } from 'lucide-react';
import { handleSaveToVault } from '@/app/actions';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { updateUserProfile } from '@/lib/user-service';
import { Textarea } from '../ui/textarea';

interface SaveToVaultDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  mediaUrl: string;
  mediaType: 'image' | 'video';
}

const initialState = {
  message: null,
  error: null,
};

export default function SaveToVaultDialog({ isOpen, onOpenChange, mediaUrl, mediaType }: SaveToVaultDialogProps) {
  const { user, profile } = useUser();
  const { toast } = useToast();

  const [state, formAction] = useActionState(handleSaveToVault, initialState);
  
  const [categories, setCategories] = useState(profile?.vaultCategories || []);
  const [selectedCategory, setSelectedCategory] = useState(categories[0] || 'Default');
  const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    if (profile?.vaultCategories) {
        setCategories(profile.vaultCategories);
        if (!profile.vaultCategories.includes(selectedCategory)) {
             setSelectedCategory(profile.vaultCategories[0] || 'Default');
        }
    }
  }, [profile?.vaultCategories, selectedCategory]);

  useEffect(() => {
    if (state.message) {
        toast({ title: 'Success', description: state.message });
        onOpenChange(false);
    }
    if (state.error) {
        toast({ title: 'Error', description: state.error, variant: 'destructive' });
    }
  }, [state, toast, onOpenChange]);

  const handleAddNewCategory = async () => {
    if (!user || !newCategory.trim()) return;
    const updatedCategories = [...categories, newCategory.trim()];
    try {
        await updateUserProfile(user.uid, { vaultCategories: updatedCategories });
        setCategories(updatedCategories);
        setSelectedCategory(newCategory.trim());
        setNewCategory('');
        toast({ title: 'Category added!' });
    } catch(e) {
        toast({ title: 'Error', description: 'Could not add category.', variant: 'destructive' });
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form action={formAction}>
            <input type="hidden" name="userId" value={user?.uid || ''} />
            <input type="hidden" name="mediaUrl" value={mediaUrl} />
            <input type="hidden" name="mediaType" value={mediaType} />
            <input type="hidden" name="category" value={selectedCategory} />
            <DialogHeader>
                <DialogTitle>Save to Your Vault</DialogTitle>
                <DialogDescription>
                    Organize your saved media by choosing a category and adding a note.
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="note">Note (for searching)</Label>
                    <Textarea name="note" id="note" placeholder="e.g. 'funny cat reaction', 'hype video'" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="category-select">Category</Label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                        <SelectTrigger id="category-select">
                            <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                           {categories.map(cat => (
                               <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                           ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="new-category">Or create a new one</Label>
                    <div className="flex gap-2">
                         <Input 
                            id="new-category" 
                            placeholder="e.g. Happy, Memes" 
                            value={newCategory} 
                            onChange={(e) => setNewCategory(e.target.value)} 
                        />
                         <Button type="button" variant="outline" onClick={handleAddNewCategory} disabled={!newCategory.trim()}>
                            <Plus className="h-4 w-4" />
                            <span className="sr-only">Add</span>
                         </Button>
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit">
                    <Save className="mr-2" />
                    Save to Vault
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
