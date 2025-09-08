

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


interface CreateTribeData {
    chiefUid: string;
    name: string;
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
        const newTribeData = {
            name: tribeName,
            chiefUid: data.chiefUid,
            icon: data.icon,
            privacy: data.privacy,
            memberCount: 1,
            createdAt: serverTimestamp(),
            members: [data.chiefUid], // Creator is the first member
            leaders: [data.chiefUid] // The creator is the first leader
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
    const tribeData = tribeDoc.data() as Tribe;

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
            memberCount: increment(1)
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

        // Remove user from tribe's members list and decrement count
        transaction.update(tribeRef, {
            members: arrayRemove(userId),
            memberCount: increment(-1)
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
        querySnapshot.docs.map(async (doc) => {
            const data = doc.data();
            const chief = await getUserProfileOnce(data.chiefUid);
            // This is a simplified version for the card, real leaders would need another lookup
            const leaders = chief ? [chief] : [];

            return {
                id: doc.id,
                name: data.name,
                icon: data.icon,
                chief,
                leaders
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

        // In a real app, you'd fetch all leaders and members
        const leaders = chief ? [chief] : []; 
        const members = data.members || [];

        return {
            id: docSnap.id,
            name: data.name,
            icon: data.icon,
            privacy: data.privacy,
            chief,
            leaders,
            memberCount: data.memberCount,
            members,
        } as Tribe;
    } else {
        return null;
    }
};
