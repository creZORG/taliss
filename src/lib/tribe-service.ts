

import { db } from './firebase';
import {
    collection,
    query,
    where,
    getDocs,
    doc,
    runTransaction,
    serverTimestamp,
    limit,
    getDoc,
    increment,
    arrayUnion,
    updateDoc,
    arrayRemove,
} from 'firebase/firestore';
import { getUserProfileOnce, UserProfile } from './user-service';
import type { Tribe } from './types';
import { Gem, Leaf, Rocket, Shield, Swords, Users } from 'lucide-react';

export const ICONS: { [key: string]: React.ElementType } = {
  Rocket,
  Shield,
  Gem,
  Leaf,
  Users,
  Swords,
};


interface CreateTribeData {
    chiefUid: string;
    name: string;
    description: string;
    category: string;
    icon: string;
    privacy: 'public' | 'private';
}

export const createTribe = async (data: CreateTribeData): Promise<string> => {
    const chiefProfile = await getUserProfileOnce(data.chiefUid);
    if (!chiefProfile) {
        throw new Error("Chief user profile not found.");
    }
    
    const tribeName = data.name.trim();
    if (tribeName.length < 3) {
        throw new Error("Tribe name must be at least 3 characters.")
    }
    const tribeNameId = tribeName.toLowerCase(); // Use a consistent ID for uniqueness check

    // Document reference for the uniqueness check
    const uniqueNameRef = doc(db, 'tribeNames', tribeNameId);
    // Reference to the user who is creating the tribe
    const userRef = doc(db, 'users', data.chiefUid);

    const newTribeId = await runTransaction(db, async (transaction) => {
        // --- All READS must happen before any WRITES ---

        // 1. Check if the user document exists
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists()) {
            throw new Error("User document not found. Cannot assign tribe to user.");
        }

        // 2. Check if the tribe name is already taken
        const uniqueNameDoc = await transaction.get(uniqueNameRef);
        if (uniqueNameDoc.exists()) {
            throw new Error(`A tribe with the name "${tribeName}" already exists.`);
        }


        // --- All WRITES happen after all reads ---

        // 3. Create the new tribe document in the 'tribes' collection
        const newTribeRef = doc(collection(db, 'tribes'));
        const newTribeData: Omit<Tribe, 'id' | 'chief'> = {
            name: tribeName,
            chiefUid: data.chiefUid,
            description: data.description,
            category: data.category,
            icon: data.icon,
            privacy: data.privacy,
            memberCount: 1,
            createdAt: serverTimestamp(),
            members: [data.chiefUid],
            roles: { [data.chiefUid]: 'leader' },
        };
        transaction.set(newTribeRef, newTribeData);

        // 4. Reserve the unique tribe name
        transaction.set(uniqueNameRef, { tribeId: newTribeRef.id });

        // 5. Update the user's profile to include the new tribe
        transaction.update(userRef, { 
            tribe: { 
                id: newTribeRef.id, 
                name: tribeName, 
                icon: data.icon 
            }
        });
        
        return newTribeRef.id;
    });

    return newTribeId;
}

export const joinTribe = async (userId: string, tribeId: string) => {
    const userRef = doc(db, 'users', userId);
    const tribeRef = doc(db, 'tribes', tribeId);

    const tribeDoc = await getDoc(tribeRef);
    if (!tribeDoc.exists()) {
        throw new Error("Tribe not found.");
    }
    const tribeData = tribeDoc.data() as Omit<Tribe, 'id'>;

    await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists()) {
            throw new Error("User profile not found.");
        }
        if (userDoc.data().tribe) {
            throw new Error("You are already in a tribe. Leave your current tribe to join a new one.");
        }
        
        // Add user to tribe's members list and increment count
        transaction.update(tribeRef, {
            members: arrayUnion(userId),
            memberCount: increment(1),
            [`roles.${userId}`]: 'member',
        });

        // Update user's profile with tribe info
        transaction.update(userRef, {
            tribe: {
                id: tribeId,
                name: tribeData.name,
                icon: tribeData.icon
            }
        });
    });
}

export const leaveTribe = async (userId: string, tribeId: string) => {
    const userRef = doc(db, 'users', userId);
    const tribeRef = doc(db, 'tribes', tribeId);

     await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        const tribeDoc = await transaction.get(tribeRef);

        if (!userDoc.exists() || !tribeDoc.exists()) {
            throw new Error("User or Tribe not found.");
        }
        
        const tribeData = tribeDoc.data() as Tribe;

        // Prevent chief from leaving for now - future stage will handle succession.
        if (tribeData.chiefUid === userId) {
            throw new Error("The tribe chief cannot leave the tribe. You must appoint a successor first.");
        }


        // Remove user from tribe's members list and decrement count
        transaction.update(tribeRef, {
            members: arrayRemove(userId),
            memberCount: increment(-1),
            [`roles.${userId}`]: undefined, // Using undefined to delete the field
        });

        // Remove tribe info from user's profile
        transaction.update(userRef, {
            tribe: null
        });
    });
}


// Get a list of public tribes
export const getPublicTribes = async (count = 10): Promise<Tribe[]> => {
    const tribesRef = collection(db, 'tribes');
    const q = query(
        tribesRef, 
        where('privacy', '==', 'public'),
        limit(count)
    );

    const querySnapshot = await getDocs(q);

    const tribes: Tribe[] = await Promise.all(
        querySnapshot.docs.map(async (docSnap) => {
            const data = docSnap.data();
            const chief = await getUserProfileOnce(data.chiefUid);

            return {
                id: docSnap.id,
                name: data.name,
                icon: data.icon,
                chief: chief, // Already handles null if chief not found
                privacy: data.privacy,
                memberCount: data.memberCount || 0,
                description: data.description,
                category: data.category,
            } as Tribe
        })
    );

    return tribes;
}


// Get a single tribe by its ID
export const getTribeById = async (tribeId: string): Promise<Tribe | null> => {
    const tribeDocRef = doc(db, 'tribes', tribeId);
    const docSnap = await getDoc(tribeDocRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        const chief = await getUserProfileOnce(data.chiefUid);

        return {
            id: docSnap.id,
            name: data.name,
            description: data.description,
            category: data.category,
            icon: data.icon,
            totemIcon: data.totemIcon,
            privacy: data.privacy,
            chief: chief, 
            leaders: [], // Placeholder for now
            memberCount: data.memberCount,
            members: data.members || [],
            roles: data.roles || {},
        } as Tribe;
    } else {
        return null;
    }
};
