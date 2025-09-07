
"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { mockUser } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Computer, MoonStar, Sun } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const themes = [
    { name: 'Electric Blue → Neon Purple', gradient: 'linear-gradient(90deg, #3A0CA3, #7209B7)' },
    { name: 'Crimson Red → Dark Violet', gradient: 'linear-gradient(90deg, #D00000, #6A0572)' },
    { name: 'Deep Navy → Cyan Blue', gradient: 'linear-gradient(90deg, #0F2027, #2C5364)' },
    { name: 'Charcoal → Steel Gray', gradient: 'linear-gradient(90deg, #232526, #414345)' },
    { name: 'Indigo → Soft Teal', gradient: 'linear-gradient(90deg, #3F2B96, #A8C0FF)' },
    { name: 'Warm Orange → Pink', gradient: 'linear-gradient(90deg, #FF512F, #DD2476)' },
];

export default function SettingsTab() {
    const { toast } = useToast();
    const [theme, setTheme] = useState('system');
    const [customTheme, setCustomTheme] = useState(themes[0].gradient);

    const handleSave = () => {
        toast({
            title: "Backend Required",
            description: "Saving settings requires backend integration.",
            variant: "destructive",
        })
    }

    const handleThemeChange = (newTheme: string) => {
        toast({
            title: "Theme Switched (UI Only)",
            description: `This would apply the ${newTheme} theme.`,
        });
        setTheme(newTheme);
    }
    
    const handleCustomThemeChange = (newTheme: string) => {
        toast({
            title: "Theme Switched (UI Only)",
            description: `This would apply the custom theme.`,
        });
        setCustomTheme(newTheme);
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
                        <AvatarImage src={mockUser.profilePicUrl} />
                        <AvatarFallback>{mockUser.displayName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <Button variant="outline">Change Photo</Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="displayName">Display Name</Label>
                        <Input id="displayName" defaultValue={mockUser.displayName} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input id="username" defaultValue={mockUser.username} />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea id="bio" placeholder="Tell the community about yourself." defaultValue="Lover of decentralized tech, creator of digital things, and a firm believer in the power of community." />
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
                        value={theme}
                        onValueChange={handleThemeChange}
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
                                    customTheme === t.gradient && "border-primary"
                                )}
                                onClick={() => handleCustomThemeChange(t.gradient)}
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
                    <p className="text-sm text-muted-foreground">alex.web3@email.com</p>
                </div>
                 <div>
                    <Label>Wallet Address</Label>
                    <p className="text-sm text-muted-foreground font-mono">{mockUser.walletAddress}</p>
                </div>
            </CardContent>
        </Card>
        
        <div className="flex justify-end">
            <Button onClick={handleSave}>Save Changes</Button>
        </div>
    </div>
  );
}
