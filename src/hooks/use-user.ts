
"use client";

import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, type UserProfile } from '@/lib/user-service';

export const useUser = () => {
    const [user, authLoading, authError] = useAuthState(auth);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [profileLoading, setProfileLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        if (user) {
            setProfileLoading(true);
            getUserProfile(user.uid)
                .then(userProfile => {
                    if (isMounted) {
                        setProfile(userProfile);
                    }
                })
                .catch(console.error)
                .finally(() => {
                    if (isMounted) {
                        setProfileLoading(false);
                    }
                });
        } else {
            setProfile(null);
            setProfileLoading(false);
        }

        return () => {
            isMounted = false;
        };
    }, [user]);

    return {
        user,
        profile,
        loading: authLoading || profileLoading,
        error: authError
    };
};
