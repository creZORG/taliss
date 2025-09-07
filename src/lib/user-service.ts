import { db } from './firebase';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, DocumentData } from 'firebase/firestore';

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
}

// Function to create a user profile document in Firestore
export const createUserProfile = async (uid: string, data: Partial<UserProfile>): Promise<void> => {
  const userDocRef = doc(db, 'users', uid);
  const docSnap = await getDoc(userDocRef);

  if (!docSnap.exists()) {
    // Document doesn't exist, create it.
    await setDoc(userDocRef, {
      uid,
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  // Optional: If the user signs in with a different method, you could merge data here.
};


// Function to get a user profile from Firestore
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const userDocRef = doc(db, 'users', uid);
  const docSnap = await getDoc(userDocRef);

  if (docSnap.exists()) {
    return { uid, ...(docSnap.data() as Omit<UserProfile, 'uid'>) };
  } else {
    // doc.data() will be undefined in this case
    console.log("No such document!");
    return null;
  }
};

// Function to update a user profile in Firestore
export const updateUserProfile = async (uid: string, data: Partial<UserProfile>): Promise<void> => {
  const userDocRef = doc(db, 'users', uid);
  await updateDoc(userDocRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};
