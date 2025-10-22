import {
  db, collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, where, onSnapshot
} from "../lib/firebase";

export type Experience = {
  title: string;
  description: string;
  date: string;   // ISO string (ej. "2025-10-22") o lo que uses
  userId: string;
};

export type ExperienceDoc = Experience & { id: string };

const experiencesCollection = collection(db, "experiences");

export const fetchExperiences = async (userId?: string): Promise<ExperienceDoc[]> => {
  const q = userId ? query(experiencesCollection, where("userId", "==", userId)) : query(experiencesCollection);
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as Experience) }));
};

export const addExperience = async (experience: Experience) => {
  const docRef = await addDoc(experiencesCollection, { ...experience });
  return docRef.id;
};

export const updateExperience = async (id: string, patch: Partial<Experience>) => {
  const ref = doc(db, "experiences", id);
  await updateDoc(ref, patch);
};

export const deleteExperience = async (id: string) => {
  const ref = doc(db, "experiences", id);
  await deleteDoc(ref);
};

export const subscribeExperiences = (userId: string, cb: (rows: ExperienceDoc[]) => void) => {
  const q = query(experiencesCollection, where("userId", "==", userId));
  return onSnapshot(q, (snap) => cb(snap.docs.map(d => ({ id: d.id, ...(d.data() as Experience) }))));
};
