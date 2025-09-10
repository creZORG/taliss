

import { db } from './firebase';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, onSnapshot, DocumentData, collection, writeBatch, increment, arrayUnion, arrayRemove, getDocs, query, where, limit, runTransaction, Timestamp, deleteField, orderBy } from 'firebase/firestore';
import { createNotification } from './notification-service';
import type { Movement, Tribe } from './types';

export interface UserProfile {
    uid: string;
    email: string;
    accountType?: 'personal' | 'brand' | 'government';
    role?: 'admin' | string;
    displayName?: string;
    username?: string;
    usernameLastUpdatedAt?: Timestamp;
    photoURL?: string;
    backgroundUrl?: string;
    bio?: string;
    theme?: string;
    website?: string;
    location?: string;
    country?: string;
    countryCode?: string;
    walletAddress?: string;
    createdAt?: any;
    updatedAt?: any;
    isPremium?: boolean;
    isPrivate?: boolean;
    isVerified?: boolean;
    isReserved?: boolean;
    messagePrivacy?: 'friends' | 'anyone';
    activeMovement?: Movement;
    affiliations?: { name: string; uid: string }[];
    tribe?: {
        id: string;
        name: string;
        icon: string;
        totemIcon: string;
        roles: { [key: string]: 'leader' | 'elder' | 'member' };
    } | null;
    // Social fields
    followerCount?: number;
    followingCount?: number;
    followers?: string[]; // Array of UIDs
    following?: string[]; // Array of UIDs
    pendingFollowers?: string[]; // Array of UIDs for private accounts
    dob?: Date;
    interests?: string[];
    initialTribeId?: string | null;
    referredBy?: string;
    bookmarks?: string[]; // Array of Post IDs
    vaultCategories?: string[];
}

// Function to create a user profile document in Firestore
export const createUserProfile = async (uid: string, data: Partial<Omit<UserProfile, 'uid'>>): Promise<void> => {
    
    const providedUsername = data.username?.toLowerCase().trim();
    if (!providedUsername) {
        // This case can happen for Google Sign-In where username is collected later.
        // We'll proceed and let the user set their username in a subsequent step.
    } else {
        const usernameDocRef = doc(db, 'usernames', providedUsername);
        const usernameDoc = await getDoc(usernameDocRef);
        if (usernameDoc.exists()) {
            throw new Error(`Username @${providedUsername} is already taken.`);
        }
    }


    if (data.accountType === 'brand' && !data.email?.endsWith('.com') && !data.email?.endsWith('.org')) {
        throw new Error("Brand accounts must register with a .com or .org email address.");
    }

    const username = providedUsername || null; // Store null if not provided
    
    const userDocRef = doc(db, 'users', uid);
    
    try {
        await runTransaction(db, async (transaction) => {
            const userDoc = await transaction.get(userDocRef);
            if (userDoc.exists()) {
                throw new Error("User document already exists.");
            }
            
            if (username) {
                const usernameDocRef = doc(db, 'usernames', username);
                const usernameDoc = await transaction.get(usernameDocRef);
                if (usernameDoc.exists()) {
                    throw new Error(`Username @${username} is already taken.`);
                }
                transaction.set(usernameDocRef, { uid });
            }

            
            // Set the user profile document
            const displayName = data.displayName || data.email?.split('@')[0] || 'New User';
            const now = serverTimestamp();
            const defaults: Partial<UserProfile> = {
                displayName: displayName,
                username: username,
                accountType: data.accountType || 'personal',
                usernameLastUpdatedAt: now,
                theme: 'system',
                isPremium: false,
                isPrivate: false,
                isVerified: data.accountType === 'brand', // Auto-verify brands for now
                isReserved: false,
                messagePrivacy: 'friends',
                bio: '',
                role: 'user', // Default role
                followerCount: 0,
                followingCount: 0,
                followers: [],
                following: [],
                pendingFollowers: [],
                affiliations: [],
                tribe: null,
                createdAt: now,
                updatedAt: now,
                interests: data.interests || [],
                initialTribeId: data.initialTribeId || null,
                referredBy: data.referredBy || null,
                bookmarks: [],
                vaultCategories: ['Default', 'Memes', 'Reactions'],
            };

            const finalData: any = {
              uid,
              ...defaults,
              ...data,
            };

            // Ensure undefined values are not sent
            Object.keys(finalData).forEach(key => {
                if(finalData[key] === undefined) {
                    delete finalData[key];
                }
            });
            
            // Convert JS Date to Firestore Timestamp
            if (data.dob) {
                finalData.dob = Timestamp.fromDate(data.dob);
            }
            
            // Ensure initialTribeId is null if not provided
            finalData.initialTribeId = finalData.initialTribeId || null;

            transaction.set(userDocRef, finalData);
        });
    } catch (e: any) {
        // Re-throw the error so the UI can catch it
        throw e;
    }
};


// Function to get a user profile from Firestore with real-time updates
export const getUserProfile = (uid: string, onUpdate: (profile: UserProfile | null) => void): (() => void) => {
  const userDocRef = doc(db, 'users', uid);
  
  const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data();
      const profileData: UserProfile = {
        uid,
        ...data as Omit<UserProfile, 'uid'>,
        dob: (data.dob as Timestamp)?.toDate() // Convert Firestore Timestamp back to Date
      };
      onUpdate(profileData);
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
     const data = docSnap.data();
    return { 
        uid, 
        ...data,
        dob: (data.dob as Timestamp)?.toDate()
    } as UserProfile
  }
  return null;
}

// Function to get a single user profile by their username
export const getUserProfileByUsername = async (username: string): Promise<UserProfile | null> => {
    const usernameDocRef = doc(db, 'usernames', username.toLowerCase());
    const usernameDoc = await getDoc(usernameDocRef);

    if (!usernameDoc.exists()) {
        return null; // Username doesn't exist
    }

    const { uid } = usernameDoc.data();
    if (!uid) {
        return null;
    }

    return await getUserProfileOnce(uid);
}

// Get multiple user profiles from an array of UIDs
export const getUserProfilesByIds = async (uids: string[]): Promise<UserProfile[]> => {
    if (uids.length === 0) {
        return [];
    }
    const usersRef = collection(db, "users");
    const q = query(usersRef, where('uid', 'in', uids));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            uid: doc.id,
            ...data,
            dob: (data.dob as Timestamp)?.toDate()
        } as UserProfile;
    });
}


// Function to update a user profile in Firestore
export const updateUserProfile = async (uid: string, data: Partial<UserProfile>): Promise<void> => {
  const userDocRef = doc(db, 'users', uid);
  const updateData: Partial<UserProfile> & { updatedAt: any } = {
    ...data,
    updatedAt: serverTimestamp(),
  };

  // Convert dob to Firestore Timestamp if it exists
  if (data.dob && data.dob instanceof Date) {
      updateData.dob = Timestamp.fromDate(data.dob);
  }

  // Ensure other fields are handled correctly
  const finalUpdateData: any = {};
  for (const key in updateData) {
      if (updateData[key as keyof typeof updateData] !== undefined) {
          finalUpdateData[key] = updateData[key as keyof typeof updateData];
      }
  }


  await updateDoc(userDocRef, finalUpdateData);
};

// Function to update a username
export const updateUsername = async (uid: string, newUsername: string): Promise<void> => {
    const newUsernameClean = newUsername.toLowerCase();
    const userProfile = await getUserProfileOnce(uid);

    if (userProfile?.accountType === 'personal' && newUsernameClean.length <= 4) {
      throw new Error("Usernames with 4 characters or less are reserved for brands.");
    }
    
    const userDocRef = doc(db, 'users', uid);
    const newUsernameDocRef = doc(db, 'usernames', newUsernameClean);

    await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        if (!userDoc.exists()) {
            throw new Error("User not found.");
        }
        
        const userData = userDoc.data();
        const oldUsername = userData.username;

        if (oldUsername === newUsernameClean) {
            throw new Error("This is already your username.");
        }

        // Check cooldown period
        const lastUpdate = userData.usernameLastUpdatedAt as Timestamp | undefined;
        if (lastUpdate) {
            const thirtyDaysInMillis = 30 * 24 * 60 * 60 * 1000;
            const nextAvailableChangeDate = lastUpdate.toMillis() + thirtyDaysInMillis;
            if (Date.now() < nextAvailableChangeDate) {
                 const daysRemaining = Math.ceil((nextAvailableChangeDate - Date.now()) / (1000 * 60 * 60 * 24));
                 throw new Error(`You can change your username again in ${daysRemaining} days.`);
            }
        }
        
        const newUsernameDoc = await transaction.get(newUsernameDocRef);
        if (newUsernameDoc.exists()) {
            throw new Error(`Username @${newUsernameClean} is already taken.`);
        }

        if (oldUsername) {
            const oldUsernameDocRef = doc(db, 'usernames', oldUsername);
            // Delete old username record
            transaction.delete(oldUsernameDocRef);
        }

        // Create new username record
        transaction.set(newUsernameDocRef, { uid });
        // Update user's profile
        transaction.update(userDocRef, { 
            username: newUsernameClean,
            usernameLastUpdatedAt: serverTimestamp()
        });
    });
};


// --- Follow/Unfollow Logic ---

export const followUser = async (followerId: string, followingId: string): Promise<{isPending: boolean}> => {
    if (followerId === followingId) {
        throw new Error("Cannot follow yourself.");
    }

    const followingRef = doc(db, 'users', followingId);
    const followingDoc = await getDoc(followingRef);
    const followingData = followingDoc.data() as UserProfile;

    if (followingData.isPrivate) {
        // Send follow request
        await updateDoc(followingRef, {
            pendingFollowers: arrayUnion(followerId)
        });
        await createNotification({
            recipientUid: followingId,
            actorUid: followerId,
            type: 'follow_request',
            entityId: followerId,
            entityUrl: `/profile/${followingData.username}`,
        });
        return { isPending: true };
    } else {
        // Follow directly
        const batch = writeBatch(db);
        const followerRef = doc(db, 'users', followerId);
        
        batch.update(followerRef, {
            following: arrayUnion(followingId),
            followingCount: increment(1)
        });
        
        batch.update(followingRef, {
            followers: arrayUnion(followerId),
            followerCount: increment(1)
        });

        await batch.commit();

        await createNotification({
            recipientUid: followingId,
            actorUid: followerId,
            type: 'follow',
            entityId: followerId,
            entityUrl: `/profile/${followingData.username}`,
        });
        return { isPending: false };
    }
}


export const unfollowUser = async (followerId: string, followingId: string) => {
    const batch = writeBatch(db);

    // Remove followingId from the follower's "following" list
    const followerRef = doc(db, 'users', followerId);
    batch.update(followerRef, {
        following: arrayRemove(followingId),
        followingCount: increment(-1)
    });
    
    // Remove followerId from the following's "followers" list
    const followingRef = doc(db, 'users', followingId);
    batch.update(followingRef, {
        followers: arrayRemove(followerId),
        followerCount: increment(-1)
    });

    await batch.commit();
}

export const approveFollowRequest = async (requesterId: string, targetUserId: string) => {
    const batch = writeBatch(db);

    const targetUserRef = doc(db, 'users', targetUserId);
    const requesterRef = doc(db, 'users', requesterId);

    // 1. Remove from pending, add to followers, increment follower count for target user
    batch.update(targetUserRef, {
        pendingFollowers: arrayRemove(requesterId),
        followers: arrayUnion(requesterId),
        followerCount: increment(1)
    });
    
    // 2. Add to following, increment following count for requester
    batch.update(requesterRef, {
        following: arrayUnion(targetUserId),
        followingCount: increment(1)
    });
    
    // 3. (Optional but good) Delete the 'follow_request' notification
    // This is complex to do here, better to handle on client by just not showing it.
    // Or, create a cloud function to clean up notifications.

    // 4. Create an "approved" notification for the requester
    await createNotification({
        recipientUid: requesterId,
        actorUid: targetUserId,
        type: 'follow_request_approved',
        entityId: targetUserId,
    });

    await batch.commit();
}


export const declineFollowRequest = async (requesterId: string, targetUserId: string) => {
    const targetUserRef = doc(db, 'users', targetUserId);
    await updateDoc(targetUserRef, {
        pendingFollowers: arrayRemove(requesterId)
    });
}


// Get a list of UIDs of users that a specific user is following
export const getFollowing = async (uid: string): Promise<string[]> => {
    const user = await getUserProfileOnce(uid);
    return user?.following || [];
}

// Get a list of UIDs of users that follow a specific user
export const getFollowers = async (uid: string): Promise<string[]> => {
    const user = await getUserProfileOnce(uid);
    return user?.followers || [];
}

export const getReferredUsers = async (referrerId: string): Promise<UserProfile[]> => {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where('referredBy', '==', referrerId), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
    } as UserProfile));
}

export const getReservedCountryAccounts = async (): Promise<UserProfile[]> => {
    const usersRef = collection(db, "users");
    const q = query(
        usersRef, 
        where("accountType", "==", "government"),
        where("isReserved", "==", true)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
}

// Gets a random user from the platform that the current user is not friends with
export const getRandomUser = async (currentUserId: string): Promise<UserProfile | null> => {
    const currentUserProfile = await getUserProfileOnce(currentUserId);
    if (!currentUserProfile) return null;

    const friendsUids = [
        ...(currentUserProfile.following || []),
        ...(currentUserProfile.followers || []),
        currentUserId,
    ];

    const usersRef = collection(db, 'users');
    let randomUser: UserProfile | null = null;
    let attempts = 0;
    
    // This is not perfectly random or efficient for large datasets, but works for smaller scale.
    // A better approach would be a backend function.
    while (!randomUser && attempts < 10) {
        const randomId = doc(collection(db, 'users')).id;
        const q = query(
            usersRef, 
            where('__name__', '>=', randomId), 
            limit(1)
        );
        const snapshot = await getDocs(q);
        
        if (!snapshot.empty) {
            const potentialUser = { uid: snapshot.docs[0].id, ...snapshot.docs[0].data() } as UserProfile;
            if (!friendsUids.includes(potentialUser.uid)) {
                randomUser = potentialUser;
            }
        }
        attempts++;
    }

    return randomUser;
}

// --- Bookmark Service Logic ---

// Toggle a bookmark on a post
export const toggleBookmark = async (userId: string, postId: string): Promise<{ wasBookmarked: boolean }> => {
    const userRef = doc(db, 'users', userId);
    let wasBookmarked = false;
    
    await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists()) {
            throw new Error("User document does not exist!");
        }

        const data = userDoc.data() as UserProfile;
        const currentBookmarks = data.bookmarks || [];
        const isBookmarked = currentBookmarks.includes(postId);

        if (isBookmarked) {
            transaction.update(userRef, {
                bookmarks: arrayRemove(postId),
            });
            wasBookmarked = false;
        } else {
            transaction.update(userRef, {
                bookmarks: arrayUnion(postId),
            });
            wasBookmarked = true;
        }
    });

    return { wasBookmarked };
};

// Get a user's bookmarked post IDs
export const getBookmarkedPosts = (userId: string, onUpdate: (postIds: string[]) => void): (() => void) => {
    const userRef = doc(db, 'users', userId);
    return onSnapshot(userRef, (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            onUpdate(data.bookmarks || []);
        } else {
            onUpdate([]);
        }
    });
};

// --- Admin User Management ---

export const getAllUsers = async (): Promise<UserProfile[]> => {
    const usersRef = collection(db, "users");
    const q = query(usersRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
    } as UserProfile));
};

export const toggleUserVerified = async (uid: string) => {
    const userRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userRef);
    if (!userDoc.exists()) throw new Error("User not found");
    const currentStatus = userDoc.data().isVerified || false;
    await updateDoc(userRef, { isVerified: !currentStatus });
    return !currentStatus;
};

export const toggleUserPremium = async (uid: string) => {
    const userRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userRef);
    if (!userDoc.exists()) throw new Error("User not found");
    const currentStatus = userDoc.data().isPremium || false;
    await updateDoc(userRef, { isPremium: !currentStatus });
    return !currentStatus;
};

