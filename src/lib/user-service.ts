
import { db } from './firebase';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, onSnapshot, DocumentData } from 'firebase/firestore';

export interface UserProfile {
    uid: string;
    email: string;
    displayName?: string;
    username?: string;
    photoURL?: string;
    bio?: string;
    theme?: string;
    walletAddress?: string;
    createdAt?: any;
    updatedAt?: any;
    isPremium?: boolean;
}

// Function to create a user profile document in Firestore
export const createUserProfile = async (uid: string, data: Partial<Omit<UserProfile, 'uid'>>): Promise<void> => {
  const userDocRef = doc(db, 'users', uid);
  const docSnap = await getDoc(userDocRef);

  // Default values for a new user
  const defaults = {
      displayName: data.email?.split('@')[0] || 'New User',
      username: data.email?.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '') || `user_${Date.now()}`,
      theme: 'system',
      isPremium: false,
      bio: '',
  };

  if (!docSnap.exists()) {
    // Document doesn't exist, create it.
    await setDoc(userDocRef, {
      uid,
      ...defaults,
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
};


// Function to get a user profile from Firestore with real-time updates
export const getUserProfile = (uid: string, onUpdate: (profile: UserProfile | null) => void): (() => void) => {
  const userDocRef = doc(db, 'users', uid);
  
  const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
    if (docSnap.exists()) {
      onUpdate({ uid, ...(docSnap.data() as Omit<UserProfile, 'uid'>) });
    } else {
      console.log("No such user document!");
      onUpdate(null);
    }
  }, (error) => {
      console.error("Error fetching user profile:", error);
      onUpdate(null);
  });

  return unsubscribe; // Return the unsubscribe function to be called on cleanup
};


// Function to get a single snapshot of a user profile
export const getUserProfileOnce = async (uid: string): Promise<UserProfile | null> => {
  const userDocRef = doc(db, "users", uid);
  const docSnap = await getDoc(userDocRef);
  if (docSnap.exists()) {
    return { uid, ...(docSnap.data() as UserProfile) }
  }
  return null;
}


// Function to update a user profile in Firestore
export const updateUserProfile = async (uid: string, data: Partial<UserProfile>): Promise<void> => {
  const userDocRef = doc(db, 'users', uid);
  await updateDoc(userDocRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};
