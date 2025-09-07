
"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Computer, MoonStar, Sun } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useUser } from '@/hooks/use-user';
import { useTheme } from '../theme/ThemeProvider';
import { updateUserProfile } from '@/lib/user-service';

const themes = [
    { name: 'Electric Blue → Neon Purple', value: 'theme-electric-blue', gradient: 'linear-gradient(90deg, #3A0CA3, #7209B7)' },
    { name: 'Crimson Red → Dark Violet', value: 'theme-crimson-red', gradient: 'linear-gradient(90deg, #D00000, #6A0572)' },
    { name: 'Deep Navy → Cyan Blue', value: 'theme-deep-navy', gradient: 'linear-gradient(90deg, #0F2027, #2C5364)' },
    { name: 'Charcoal → Steel Gray', value: 'theme-charcoal-gray', gradient: 'linear-gradient(90deg, #232526, #414345)' },
    { name: 'Indigo → Soft Teal', value: 'theme-indigo-teal', gradient: 'linear-gradient(90deg, #3F2B96, #A8C0FF)' },
    { name: 'Warm Orange → Pink', value: 'theme-warm-orange', gradient: 'linear-gradient(90deg, #FF512F, #DD2476)' },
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
        setTheme(newTheme); // Update UI immediately
        updateUserProfile(user.uid, { theme: newTheme }).catch((error) => {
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
                <CardDescription>Customize the look and feel of the application.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Appearance</Label>
                     <RadioGroup
                        value={theme?.startsWith('theme-') ? 'custom' : theme}
                        onValueChange={(value) => value !== 'custom' && handleThemeChange(value)}
                        className="grid grid-cols-3 gap-2"
                        >
                        <Label
                            className={cn(
                            "flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground cursor-pointer text-center",
                            theme === 'system' && "border-primary"
                            )}
                        >
                            <RadioGroupItem value="system" id="system" className="sr-only" />
                            <Computer className="mb-2"/>
                            System
                        </Label>
                        <Label
                            className={cn(
                            "flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground cursor-pointer text-center",
                            theme === 'light' && "border-primary"
                            )}
                        >
                            <RadioGroupItem value="light" id="light" className="sr-only" />
                             <Sun className="mb-2"/>
                            Light
                        </Label>
                         <Label
                            className={cn(
                            "flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground cursor-pointer text-center",
                            theme === 'dark' && "border-primary"
                            )}
                        >
                             <RadioGroupItem value="dark" id="dark" className="sr-only" />
                             <MoonStar className="mb-2"/>
                            Dark
                        </Label>
                    </RadioGroup>
                </div>
                 <div className="space-y-2">
                    <Label>Custom Themes</Label>
                    <div className="grid grid-cols-2 gap-4">
                        {themes.map(t => (
                            <Card 
                                key={t.name}
                                className={cn(
                                    "p-4 cursor-pointer border-2 hover:border-primary transition-all",
                                    theme === t.value && "border-primary"
                                )}
                                onClick={() => handleThemeChange(t.value)}
                            >
                                <div className="text-sm font-medium mb-2">{t.name}</div>
                                <div 
                                    className="h-10 w-full rounded"
                                    style={{ background: t.gradient }}
                                />
                            </Card>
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
