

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
    Timestamp,
    collectionGroup,
    writeBatch,
    deleteField,
} from 'firebase/firestore';
import { getUserProfileOnce, UserProfile, getUserProfilesByIds } from './user-service';
import type { Tribe, TribeMember, TribeMemberRole } from './types';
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
    motto: string;
    rules: string;
    category: string;
    emblem: string; // formerly icon
    totemIcon: string;
    privacy: 'public' | 'private';
    bannerUrl?: string;
    backgroundUrl?: string;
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
    const tribeNameId = tribeName.toLowerCase().replace(/\s+/g, '-');

    const uniqueNameRef = doc(db, 'tribeNames', tribeNameId);
    const userRef = doc(db, 'users', data.chiefUid);

    const newTribeId = await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists()) {
            throw new Error("User document not found. Cannot assign tribe to user.");
        }

        const uniqueNameDoc = await transaction.get(uniqueNameRef);
        if (uniqueNameDoc.exists()) {
            throw new Error(`A tribe with the name "${tribeName}" already exists.`);
        }

        const newTribeRef = doc(collection(db, 'tribes'));
        const newTribeData: Omit<Tribe, 'id' | 'chief'> = {
            name: tribeName,
            motto: data.motto,
            rules: data.rules,
            chiefUid: data.chiefUid,
            description: data.motto, // Using motto as description for now
            category: data.category,
            icon: data.emblem, // renamed from icon
            totemIcon: data.totemIcon,
            privacy: data.privacy,
            memberCount: 1,
            createdAt: serverTimestamp() as Timestamp,
            members: [data.chiefUid],
            roles: { [data.chiefUid]: 'leader' },
            bannerUrl: data.bannerUrl || null,
            backgroundUrl: data.backgroundUrl || null,
        };
        transaction.set(newTribeRef, newTribeData);

        // Add creator to members subcollection
        const memberRef = doc(db, 'tribes', newTribeRef.id, 'members', data.chiefUid);
        const memberData: TribeMember = {
            uid: data.chiefUid,
            role: 'leader',
            stats: { postCount: 0, likeCount: 0 },
            level: 'Leader'
        };
        transaction.set(memberRef, memberData);

        transaction.set(uniqueNameRef, { tribeId: newTribeRef.id });

        transaction.update(userRef, { 
            tribe: { 
                id: newTribeRef.id, 
                name: tribeName, 
                icon: data.emblem,
                totemIcon: data.totemIcon,
                roles: { [data.chiefUid]: 'leader' }
            }
        });
        
        return newTribeRef.id;
    });

    return newTribeId;
}

export const joinTribe = async (userId: string, tribeId: string) => {
    const userRef = doc(db, 'users', userId);
    const tribeRef = doc(db, 'tribes', tribeId);
    const memberRef = doc(db, 'tribes', tribeId, 'members', userId);

    const tribeDoc = await getDoc(tribeRef);
    if (!tribeDoc.exists()) {
        throw new Error("Tribe not found.");
    }
    const tribeData = tribeDoc.data() as Omit<Tribe, 'id' | 'chief'>;

    await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        if (!userDoc.exists()) {
            throw new Error("User profile not found.");
        }
        if (userDoc.data().tribe) {
            throw new Error("You are already in a tribe. Leave your current tribe to join a new one.");
        }
        
        // Add user to tribe's members array and increment count
        transaction.update(tribeRef, {
            members: arrayUnion(userId),
            memberCount: increment(1),
            [`roles.${userId}`]: 'member',
        });

        // Add user to members subcollection
        const memberData: TribeMember = {
            uid: userId,
            role: 'newbie',
            stats: { postCount: 0, likeCount: 0 },
            level: 'Newbie'
        };
        transaction.set(memberRef, memberData);


        // Update user's profile with tribe info
        transaction.update(userRef, {
            tribe: {
                id: tribeId,
                name: tribeData.name,
                icon: tribeData.icon,
                totemIcon: tribeData.totemIcon,
                roles: tribeData.roles
            }
        });
    });
}

export const leaveTribe = async (userId: string, tribeId: string) => {
    const userRef = doc(db, 'users', userId);
    const tribeRef = doc(db, 'tribes', tribeId);
    const memberRef = doc(db, 'tribes', tribeId, 'members', userId);

     await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userRef);
        const tribeDoc = await transaction.get(tribeRef);

        if (!userDoc.exists() || !tribeDoc.exists()) {
            throw new Error("User or Tribe not found.");
        }
        
        const tribeData = tribeDoc.data() as Tribe;

        if (tribeData.chiefUid === userId) {
            throw new Error("The tribe chief cannot leave the tribe. You must appoint a successor first.");
        }

        // Remove user from tribe's members array and decrement count
        transaction.update(tribeRef, {
            members: arrayRemove(userId),
            memberCount: increment(-1),
            [`roles.${userId}`]: deleteField(),
        });

        // Remove user from members subcollection
        transaction.delete(memberRef);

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
                ...data,
                chief: chief,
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
            ...data,
            chief: chief,
        } as Tribe;
    } else {
        return null;
    }
};

export const getTribeMembers = async (tribeId: string): Promise<(TribeMember & UserProfile)[]> => {
    const membersRef = collection(db, 'tribes', tribeId, 'members');
    const memberSnapshot = await getDocs(membersRef);
    const memberData = memberSnapshot.docs.map(d => d.data() as TribeMember);

    const memberUids = memberData.map(m => m.uid);
    if (memberUids.length === 0) return [];
    
    const userProfiles = await getUserProfilesByIds(memberUids);
    const profileMap = new Map(userProfiles.map(p => [p.uid, p]));

    return memberData.map(member => ({
        ...member,
        ...(profileMap.get(member.uid) || {})
    }));
}


export const promoteMemberToElder = async (tribeId: string, memberUid: string, newRole: 'elder' | 'member') => {
    const memberRef = doc(db, 'tribes', tribeId, 'members', memberUid);
    const tribeRef = doc(db, 'tribes', tribeId);
    await runTransaction(db, async(transaction) => {
        const memberDoc = await transaction.get(memberRef);
        if (!memberDoc.exists()) {
            throw new Error("Member not found in this tribe.");
        }
        transaction.update(memberRef, { role: newRole });
        transaction.update(tribeRef, { [`roles.${memberUid}`]: newRole });
    });
}
