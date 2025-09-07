
"use client";

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, type UserProfile } from '@/lib/user-service';
import { User } from 'firebase/auth';

export const useUser = () => {
    const [user, authLoading, authError] = useAuthState(auth);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [profileLoading, setProfileLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        let unsubscribe: (() => void) | undefined;

        const fetchProfile = async (currentUser: User) => {
            if (!isMounted) return;
            setProfileLoading(true);
            try {
                const userProfile = await getUserProfile(currentUser.uid);
                if (isMounted) {
                    setProfile(userProfile);
                }
            } catch (error) {
                console.error("Failed to fetch user profile:", error);
                 if (isMounted) {
                    setProfile(null);
                 }
            } finally {
                if (isMounted) {
                    setProfileLoading(false);
                }
            }
        };

        if (user) {
            fetchProfile(user);
        } else if (!authLoading) {
            setProfile(null);
            setProfileLoading(false);
        }

        return () => {
            isMounted = false;
        };
    }, [user, authLoading]);

    return {
        user,
        profile,
        loading: authLoading || profileLoading,
        error: authError
    };
};
