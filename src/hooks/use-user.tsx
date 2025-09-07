
"use client";

import { useState, useEffect, useContext, createContext, useCallback } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { getUserProfile, type UserProfile } from '@/lib/user-service';
import { User } from 'firebase/auth';
import { useRouter } from 'next/navigation';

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

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, authLoading, authError] = useAuthState(auth);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const router = useRouter();
    
    const loading = authLoading || profileLoading;

    const manageSession = useCallback(async (currentUser: User | null) => {
        if (currentUser) {
            try {
                const idToken = await currentUser.getIdToken();
                await fetch('/api/auth/session', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ idToken }),
                });
            } catch (error) {
                console.error('Failed to create session cookie:', error);
            }
        } else {
             try {
                await fetch('/api/auth/session', { method: 'DELETE' });
            } catch (error) {
                console.error('Failed to clear session cookie:', error);
            }
        }
    }, []);

    useEffect(() => {
        let unsubscribe: (() => void) | undefined;
        setProfileLoading(true);

        manageSession(user);

        if (user) {
            unsubscribe = getUserProfile(user.uid, (profileData) => {
                setProfile(profileData);
                setProfileLoading(false);
                 // If the user is logged in and we have their profile, but they are on the login page, redirect them.
                if (profileData && window.location.pathname === '/login') {
                    router.push('/');
                }
            });
        } else {
            setProfile(null);
            setProfileLoading(false);
        }
        
        return () => {
            if (unsubscribe) {
                unsubscribe();
            }
        };
    }, [user, manageSession, router]);
    
    const value = {
        user,
        profile,
        loading,
    };

    return (
        <UserContext.Provider value={value}>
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
