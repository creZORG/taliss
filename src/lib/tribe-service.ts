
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
} from 'firebase/firestore';
import { getUserProfileOnce } from './user-service';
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

    // Reference to the tribes collection
    const tribesRef = collection(db, 'tribes');

    // Transaction to ensure atomicity
    const newTribeId = await runTransaction(db, async (transaction) => {
        // 1. Check if a tribe with the same name already exists
        const nameQuery = query(tribesRef, where('name', '==', tribeName));
        const nameQuerySnapshot = await getDocs(nameQuery);
        if (!nameQuerySnapshot.empty) {
            throw new Error(`A tribe with the name "${tribeName}" already exists.`);
        }

        // 2. Create the new tribe document
        const newTribeRef = doc(collection(db, 'tribes'));
        const newTribeData = {
            name: tribeName,
            chiefUid: data.chiefUid,
            icon: data.icon,
            privacy: data.privacy,
            memberCount: 1,
            createdAt: serverTimestamp(),
            members: [data.chiefUid],
            leaders: [data.chiefUid] // The creator is the first leader
        };
        transaction.set(newTribeRef, newTribeData);

        // 3. Update the user's profile to include the new tribe
        const userRef = doc(db, 'users', data.chiefUid);
        const userDoc = await transaction.get(userRef);

        if (!userDoc.exists()) {
            throw new Error("User document not found. Cannot assign tribe to user.");
        }

        const userData = userDoc.data();
        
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
