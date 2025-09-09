
"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useUser } from '@/hooks/use-user';
import { updateUserProfile } from '@/lib/user-service';
import { handleUpdateUsername } from '@/app/actions';
import { Check, ShieldCheck, UserCog, Palette, Trash2, Loader2, AlertTriangle, KeySquare, MessageCircle, Users, Building } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from '@/components/ui/switch';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';

const themes = [
    { value: 'theme-warm-orange', name: 'Warm Orange', gradient: 'linear-gradient(to top right, hsl(337 78% 50%), hsl(10 100% 65%))' },
    { value: 'theme-indigo-teal', name: 'Indigo Teal', gradient: 'linear-gradient(to top right, hsl(247 54% 45%), hsl(210 100% 80%))' },
    { value: 'theme-electric-blue', name: 'Electric Blue', gradient: 'linear-gradient(to top right, hsl(217 91% 60%), hsl(257 98% 68%))' },
    { value: 'theme-crimson-red', name: 'Crimson Red', gradient: 'linear-gradient(to top right, hsl(282 81% 25%), hsl(350 100% 50%))' },
    { value: 'theme-deep-navy', name: 'Deep Navy', gradient: 'linear-gradient(to top right, hsl(200 15% 25%), hsl(197 71% 73%))' },
    { value: 'theme-charcoal-gray', name: 'Charcoal Gray', gradient: 'linear-gradient(to top right, hsl(220 5% 40%), hsl(220 5% 70%))' },
];


function UpdateUsernameForm() {
    const { toast } = useToast();
    const { user, profile } = useUser();
    const [usernameState, formAction] = useActionState(handleUpdateUsername, { message: null, error: null });
    const formRef = useRef<HTMLFormElement>(null);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        if (usernameState.message) {
            toast({ title: "Success", description: usernameState.message });
            formRef.current?.reset();
        }
        if (usernameState.error) {
            toast({ title: "Error", description: usernameState.error, variant: "destructive" });
        }
    }, [usernameState, toast]);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => {
            formAction(formData);
        });
    }

    return (
        <form onSubmit={handleSubmit} ref={formRef}>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><KeySquare/> Change Username</CardTitle>
                    <CardDescription>You can change your username once every 30 days. Your old username will be released and can be taken by others.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <input type="hidden" name="uid" value={user?.uid || ''} />
                    <div className="space-y-2">
                        <Label htmlFor="newUsername">New Username</Label>
                        <Input id="newUsername" name="newUsername" placeholder={profile?.accountType === 'brand' ? 'new_brand_name' : 'your_new_handle'} required />
                    </div>
                    <div className="flex justify-end">
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button type="button" disabled={isPending}>
                                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save Changes
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This will permanently change your username. Your old username will become available for others to use. This action cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction asChild>
                                       <Button type="submit" form={formRef.current ? formRef.current.id : undefined} onClick={() => formRef.current?.requestSubmit()}>Confirm Change</Button>
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </CardContent>
            </Card>
        </form>
    )
}

export default function SettingsTab() {
    const { toast } = useToast();
    const { user, profile, loading } = useUser();
    const { theme, setTheme } = useTheme();

    const handleSaveProfile = () => {
        if (!user || !profile) return;

        const displayName = (document.getElementById('displayName') as HTMLInputElement).value;
        const bio = (document.getElementById('bio') as HTMLTextAreaElement).value;

        updateUserProfile(user.uid, { displayName, bio })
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

    const handlePrivacyChange = (setting: 'isPrivate' | 'messagePrivacy', value: boolean | 'friends' | 'anyone') => {
        if (!user) return;
        updateUserProfile(user.uid, { [setting]: value })
            .then(() => {
                toast({
                    title: "Privacy Updated",
                    description: `Your settings have been saved.`,
                });
            })
            .catch((error) => {
                 toast({
                    title: "Error",
                    description: `Failed to update privacy settings: ${error.message}`,
                    variant: "destructive",
                });
            })
    }

    if (loading || !profile) {
        return <div>Loading settings...</div>
    }

  return (
    <div className="space-y-8">
        <Tabs defaultValue="profile" className="w-full">
            <TabsList className={cn("grid w-full", profile.accountType === 'brand' ? "grid-cols-5" : "grid-cols-4")}>
                <TabsTrigger value="profile">Profile</TabsTrigger>
                {profile.accountType === 'brand' && <TabsTrigger value="affiliations">Affiliations</TabsTrigger>}
                <TabsTrigger value="theme">Appearance</TabsTrigger>
                <TabsTrigger value="privacy">Privacy</TabsTrigger>
                <TabsTrigger value="account">Account</TabsTrigger>
            </TabsList>
            
            <TabsContent value="profile" className="mt-6 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Public Profile</CardTitle>
                        <CardDescription>This information will be displayed on your profile.</CardDescription>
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
                                <Input id="username" value={profile.username} disabled />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="bio">Bio</Label>
                            <Textarea id="bio" placeholder="Tell the community about yourself." defaultValue={profile.bio} />
                        </div>

                        <div className="flex justify-end">
                            <Button onClick={handleSaveProfile}>Save Changes</Button>
                        </div>
                    </CardContent>
                </Card>

                <UpdateUsernameForm />

            </TabsContent>
            
            {profile.accountType === 'brand' && (
                <TabsContent value="affiliations" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Building/> Manage Affiliations</CardTitle>
                            <CardDescription>Add or remove accounts affiliated with your brand.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">Affiliation management tools are coming soon.</p>
                        </CardContent>
                    </Card>
                </TabsContent>
            )}

            <TabsContent value="theme" className="mt-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Palette/> Theme</CardTitle>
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
                                                "rounded-lg border-2 p-4 flex flex-col justify-between h-24 transition-all",
                                                theme === t.value ? "border-primary ring-2 ring-primary scale-105" : "border-border hover:border-primary/50"
                                            )}
                                            style={{ background: t.gradient }}
                                        >
                                            <div className="flex justify-end">
                                                {theme === t.value && (
                                                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-black">
                                                        <Check className="h-4 w-4" />
                                                    </div>
                                                )}
                                            </div>
                                            <p className="text-sm font-medium text-white mt-3 truncate">{t.name}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="privacy" className="mt-6">
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><ShieldCheck/> Privacy</CardTitle>
                        <CardDescription>Manage who can see your activity and information.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div>
                                <Label htmlFor="private-account" className="font-semibold">Private Account</Label>
                                <p className="text-sm text-muted-foreground mt-1">
                                    If enabled, you will have to approve followers, and only they can see your posts and activity.
                                </p>
                            </div>
                            <Switch 
                                id="private-account"
                                checked={profile.isPrivate}
                                onCheckedChange={(checked) => handlePrivacyChange('isPrivate', checked)}
                             />
                        </div>

                        <div>
                            <Label className="font-semibold">Who can message you</Label>
                            <RadioGroup 
                                defaultValue={profile.messagePrivacy || 'friends'}
                                onValueChange={(value: 'friends' | 'anyone') => handlePrivacyChange('messagePrivacy', value)}
                                className="mt-2 space-y-1"
                            >
                                <div className="flex items-center space-x-3 rounded-lg border p-4">
                                    <RadioGroupItem value="friends" id="friends" />
                                     <Users className="h-5 w-5 text-muted-foreground"/>
                                    <div className="flex-1">
                                        <Label htmlFor="friends">Friends</Label>
                                        <p className="text-xs text-muted-foreground">Only people you mutually follow can send you messages.</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3 rounded-lg border p-4">
                                    <RadioGroupItem value="anyone" id="anyone" />
                                    <MessageCircle className="h-5 w-5 text-muted-foreground"/>
                                    <div className="flex-1">
                                        <Label htmlFor="anyone">Anyone on the platform can send you a message request.</Label>
                                    </div>
                                </div>
                            </RadioGroup>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="account" className="mt-6">
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><UserCog/> Account</CardTitle>
                        <CardDescription>Manage your account settings.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <Label>Email Address</Label>
                            <p className="text-sm text-muted-foreground">{profile.email}</p>
                        </div>
                        <div>
                            <Label>Wallet Address</Label>
                            <p className="text-sm text-muted-foreground font-mono">{profile.walletAddress || 'Not connected'}</p>
                        </div>
                        <div className="pt-4">
                            <Button variant="destructive" className="flex items-center gap-2">
                                <Trash2/> Delete Account
                            </Button>
                             <p className="text-xs text-muted-foreground mt-2">
                                This action is permanent and cannot be undone.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>

        </Tabs>
    </div>
  );
}
