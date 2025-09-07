
"use client";

import { useActionState, useEffect, useRef, useState } from 'react';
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
import { Check, ShieldCheck, UserCog, Palette, Trash2, Loader2, AlertTriangle, KeySquare } from 'lucide-react';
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
} from "@/components/ui/alert-dialog"

const themes = [
    { name: 'Default Dark', value: 'dark', gradient: 'linear-gradient(90deg, hsl(20 14% 4%), hsl(20 14% 10%))' },
    { name: 'Default Light', value: 'light', gradient: 'linear-gradient(90deg, hsl(48 83% 97%), hsl(48 83% 90%))' },
    { name: 'Electric Blue', value: 'theme-electric-blue', gradient: 'linear-gradient(90deg, #3A0CA3, #7209B7)' },
    { name: 'Crimson Red', value: 'theme-crimson-red', gradient: 'linear-gradient(90deg, #D00000, #6A0572)' },
    { name: 'Deep Navy', value: 'theme-deep-navy', gradient: 'linear-gradient(90deg, #0F2027, #2C5364)' },
    { name: 'Charcoal Gray', value: 'theme-charcoal-gray', gradient: 'linear-gradient(90deg, #232526, #414345)' },
    { name: 'Indigo & Teal', value: 'theme-indigo-teal', gradient: 'linear-gradient(90deg, #3F2B96, #A8C0FF)' },
    { name: 'Warm Orange', value: 'theme-warm-orange', gradient: 'linear-gradient(90deg, #FF512F, #DD2476)' },
];

function SubmitUsernameButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
             {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Change
        </Button>
    )
}

function UpdateUsernameForm() {
    const { toast } = useToast();
    const [usernameState, formAction] = useActionState(handleUpdateUsername, { message: null, error: null });
    const formRef = useRef<HTMLFormElement>(null);
    const { pending } = useFormStatus();

    useEffect(() => {
        if (usernameState.message) {
            toast({ title: "Success", description: usernameState.message });
            formRef.current?.reset();
        }
        if (usernameState.error) {
            toast({ title: "Error", description: usernameState.error, variant: "destructive" });
        }
    }, [usernameState, toast]);

    return (
        <form action={formAction} ref={formRef}>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><KeySquare/> Change Username</CardTitle>
                    <CardDescription>You can change your username once every 30 days. Your old username will be released and can be taken by others.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="newUsername">New Username</Label>
                        <Input id="newUsername" name="newUsername" placeholder="your_new_handle" required />
                    </div>
                    <div className="flex justify-end">
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button type="button" disabled={pending}>Save Changes</Button>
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
                                        <SubmitUsernameButton/>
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

    const handlePrivacyChange = (isPrivate: boolean) => {
        if (!user) return;
        updateUserProfile(user.uid, { isPrivate })
            .then(() => {
                toast({
                    title: "Privacy Updated",
                    description: `Your account is now ${isPrivate ? 'private' : 'public'}.`,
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
            <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="profile">Profile</TabsTrigger>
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
                                onCheckedChange={handlePrivacyChange}
                             />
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
