import { db, collection, doc, getDocs, addDoc, onSnapshot, query, where, updateDoc } from "../lib/firebase";

const petsCollection = collection(db, "pets");

export type PetId = { 
    userId: string;  
    petName: string;
    type: string;
}

export type PetStats = { 
    level: number;
    xp: number;
    stats: {
      fun: number;
      rest: number;
      fullnes: number;
      curiosity: number;
    }
}

const defaultStats = {
    level: 1,
    xp: 0,
    stats: {
      fun: 0,
      rest: 0,
      fullnes: 0,
      curiosity: 0,
    },
};

export type Pet = PetId & PetStats 
export type PetDocument = Pet & {id: string}

export const fetchPet = async (userId: string): Promise<PetDocument | null> => {
  const q = query(petsCollection, where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.empty ? null : (snap.docs[0].data() as PetDocument);
};

export const createPet = async ( petId : PetId) : Promise<string> => {
  const docRef = await addDoc(petsCollection, { 
    ...petId, 
    ...defaultStats, 
  } as Pet); 
  return docRef.id
};

export const updatePet = async (id : string, petStats : PetStats) => { 
    const docRef = doc(db, "pets", id);
    await updateDoc(docRef, petStats);
}