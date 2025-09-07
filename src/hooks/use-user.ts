
"use client";

import { useState, useEffect, useContext, createContext } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, type UserProfile } from '@/lib/user-service';
import { User } from 'firebase/auth';

interface UserContextType {
    user: User | null | undefined;
    profile: UserProfile | null;
    loading: boolean;
}

const UserContext = createContext<UserContextType>({
    user: undefined,
    profile: null,
    loading: true,
});

const useUserInternal = () => {
    const [user, authLoading, authError] = useAuthState(auth);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [profileLoading, setProfileLoading] = useState(true);

    useEffect(() => {
        if (authLoading) {
            setProfileLoading(true);
            return;
        }

        if (!user) {
            setProfile(null);
            setProfileLoading(false);
            return;
        }

        const unsubscribe = getUserProfile(user.uid, (profileData) => {
            setProfile(profileData);
            setProfileLoading(false);
        });

        return () => unsubscribe();

    }, [user, authLoading]);

    return {
        user,
        profile,
        loading: authLoading || profileLoading,
    };
};

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
    const userData = useUserInternal();
    return (
        <UserContext.Provider value={userData}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
