
"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useUser } from '@/hooks/use-user';
import { useTheme } from 'next-themes';
import { updateUserProfile } from '@/lib/user-service';
import { Check } from 'lucide-react';

const themes = [
    { name: 'Default Dark', value: 'dark', bg: 'hsl(20 14% 4%)', primary: 'hsl(34 100% 50%)', accent: 'hsl(4 81% 60%)' },
    { name: 'Default Light', value: 'light', bg: 'hsl(48 83% 97%)', primary: 'hsl(34 100% 50%)', accent: 'hsl(4 81% 60%)' },
    { name: 'Electric Blue', value: 'theme-electric-blue', bg: 'hsl(260 100% 5%)', primary: 'hsl(257 98% 68%)', accent: 'hsl(217 91% 60%)' },
    { name: 'Crimson Red', value: 'theme-crimson-red', bg: 'hsl(286 90% 5%)', primary: 'hsl(350 100% 50%)', accent: 'hsl(282 81% 25%)' },
    { name: 'Deep Navy', value: 'theme-deep-navy', bg: 'hsl(200 30% 6%)', primary: 'hsl(197 71% 73%)', accent: 'hsl(200 15% 25%)' },
    { name: 'Charcoal Gray', value: 'theme-charcoal-gray', bg: 'hsl(220 5% 10%)', primary: 'hsl(220 5% 70%)', accent: 'hsl(220 5% 40%)' },
    { name: 'Indigo & Teal', value: 'theme-indigo-teal', bg: 'hsl(247 60% 10%)', primary: 'hsl(210 100% 80%)', accent: 'hsl(247 54% 45%)' },
    { name: 'Warm Orange', value: 'theme-warm-orange', bg: 'hsl(15 80% 5%)', primary: 'hsl(10 100% 65%)', accent: 'hsl(337 78% 50%)' },
];


export default function SettingsTab() {
    const { toast } = useToast();
    const { user, profile, loading } = useUser();
    const { theme, setTheme } = useTheme();

    const handleSave = () => {
        if (!user || !profile) return;

        const displayName = (document.getElementById('displayName') as HTMLInputElement).value;
        const username = (document.getElementById('username') as HTMLInputElement).value;
        const bio = (document.getElementById('bio') as HTMLTextAreaElement).value;

        updateUserProfile(user.uid, { displayName, username, bio })
            .then(() => {
                toast({
                    title: "Profile Saved",
                    description: "Your profile information has been updated.",
                });
            })
            .catch((error) => {
                 toast({
                    title: "Error",
                    description: `Failed to save profile: ${error.message}`,
                    variant: "destructive",
                });
            })
    }
    
    const handleThemeChange = (newTheme: string) => {
        if (!user) {
            toast({
                title: "Not Logged In",
                description: "You must be logged in to change your theme.",
                variant: "destructive",
            });
            return;
        }
        setTheme(newTheme); // Update UI immediately via next-themes
        updateUserProfile(user.uid, { theme: newTheme }).catch((error) => { // Persist to Firebase
            toast({
                title: "Theme Sync Failed",
                description: `Could not save theme preference: ${error.message}`,
                variant: "destructive",
            });
            // Optionally revert theme change here
        });
    }

    if (loading || !profile) {
        return <div>Loading settings...</div>
    }

  return (
    <div className="space-y-8">
        <Card>
            <CardHeader>
                <CardTitle>Profile</CardTitle>
                <CardDescription>Update your public profile information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                    <Avatar className="h-20 w-20">
                        <AvatarImage src={profile.photoURL || `https://placehold.co/100x100/374151/FFFFFF?text=${profile.displayName?.charAt(0)}`} />
                        <AvatarFallback>{profile.displayName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <Button variant="outline">Change Photo</Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="displayName">Display Name</Label>
                        <Input id="displayName" defaultValue={profile.displayName} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input id="username" defaultValue={profile.username} />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea id="bio" placeholder="Tell the community about yourself." defaultValue={profile.bio} />
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Theme</CardTitle>
                <CardDescription>Customize the look and feel of the application. Your choice is saved automatically.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                 <div className="space-y-2">
                    <Label>Custom Color Themes</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {themes.map(t => (
                            <div key={t.value} onClick={() => handleThemeChange(t.value)} className="cursor-pointer">
                                <div
                                    className={cn(
                                        "rounded-lg border-2 p-2 transition-all",
                                        theme === t.value ? "border-primary scale-105" : "border-border hover:border-primary/50"
                                    )}
                                    style={{ backgroundColor: t.bg }}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <div style={{ color: t.primary }} className="h-4 w-12 rounded-full" />
                                            <div style={{ color: t.accent }} className="h-3 w-8 rounded-full" />
                                        </div>
                                         {theme === t.value && (
                                            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                                <Check className="h-4 w-4" />
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-sm font-medium text-foreground mt-3 truncate">{t.name}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Account</CardTitle>
                <CardDescription>Manage your account settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <Label>Email</Label>
                    <p className="text-sm text-muted-foreground">{profile.email}</p>
                </div>
                 <div>
                    <Label>Wallet Address</Label>
                    <p className="text-sm text-muted-foreground font-mono">{profile.walletAddress || 'Not connected'}</p>
                </div>
            </CardContent>
        </Card>
        
        <div className="flex justify-end">
            <Button onClick={handleSave}>Save Changes</Button>
        </div>
    </div>
  );
}
