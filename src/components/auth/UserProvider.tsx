
"use client";

import { createContext } from 'react';
import { useUser } from '@/hooks/use-user';
import type { UserProfile } from '@/lib/user-service';
import type { User } from 'firebase/auth';

interface UserContextType {
    user: User | null | undefined;
    profile: UserProfile | null;
    loading: boolean;
}

export const UserContext = createContext<UserContextType>({
    user: null,
    profile: null,
    loading: true,
});

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
    const { user, profile, loading } = useUser();
    return (
        <UserContext.Provider value={{ user, profile, loading }}>
            {children}
        </UserContext.Provider>
    );
};
