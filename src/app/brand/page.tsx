
'use client';

import Header from '@/components/layout/Header';
import { useUser } from '@/hooks/use-user';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Loader2, Building } from 'lucide-react';

export default function BrandPortalPage() {
    const { user, profile, loading } = useUser();
    const router = useRouter();

    if (loading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (!user) {
        router.push('/login');
        return null;
    }

    if (profile?.accountType !== 'brand') {
        return (
            <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background text-foreground text-center p-4">
                <Header />
                <main className="flex-1 flex items-center justify-center">
                    <Card className="max-w-lg">
                        <CardHeader>
                            <CardTitle className="text-3xl font-bold text-primary">Access Denied</CardTitle>
                            <CardDescription>This portal is for brand accounts only.</CardDescription>
                        </CardHeader>
                        <CardContent>
                           <Button asChild>
                                <Link href="/">Go to Homepage</Link>
                           </Button>
                        </CardContent>
                    </Card>
                </main>
            </div>
        );
    }
    
    return (
         <div className="flex min-h-screen w-full flex-col bg-background">
            <Header />
            <main className="flex-1 p-4 md:p-8">
                <div className="mx-auto max-w-4xl space-y-8">
                    <Card className="text-center bg-card/50 border-primary/20">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-3 text-3xl font-bold text-primary">
                                <Building className="h-8 w-8" />
                                Brand Portal
                            </CardTitle>
                            <CardDescription className="text-lg">
                                Welcome, {profile.displayName}. Manage your brand presence here.
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Coming Soon</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">
                                The brand portal is under construction. Soon you'll be able to manage your affiliations, view analytics, and launch campaigns.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </main>
         </div>
    );
}
