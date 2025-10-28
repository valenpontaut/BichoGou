import {
  db,
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
} from "../lib/firebase";

export type ExperienceCore = {
  title: string;
  description: string;
  date: string;
  userId: string;
};

export type ExperienceDetails = {
  location?: { name: string; lat: number; lng: number };
  time?: string;
  eventType?: "evento" | "actividad";
  photos?: string[];
  rating?: number;
  reviewsCount: number;
  scheduleText?: string;
};

export type Experience = ExperienceCore & ExperienceDetails;
export type ExperienceDoc = Experience & { id: string };

const experiencesCollection = collection(db, "experiences");

export const fetchExperiences = async (userId?: string): Promise<ExperienceDoc[]> => {
  const qRef = userId
    ? query(experiencesCollection, where("userId", "==", userId))
    : query(experiencesCollection);

  const snap = await getDocs(qRef);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Experience) }));
};

export const fetchExperienceById = async (id: string): Promise<ExperienceDoc | null> => {
  const ref = doc(db, "experiences", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Experience) };
};

export const subscribeExperienceById = (
  id: string,
  cb: (row: ExperienceDoc | null) => void
) => {
  const ref = doc(db, "experiences", id);
  return onSnapshot(ref, (snap) => {
    cb(snap.exists() ? { id: snap.id, ...(snap.data() as Experience) } : null);
  });
};

export const addExperience = async (experience: ExperienceCore & ExperienceDetails): Promise<string> => {
  const ref = await addDoc(experiencesCollection, {
    ...experience,
    photos: experience.photos ?? [],
    rating: experience.rating ?? undefined,
    reviewsCount: experience.reviewsCount ?? 0,
  } as Experience);
  return ref.id;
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
  const qRef = query(experiencesCollection, where("userId", "==", userId));
  return onSnapshot(qRef, (snap) =>
    cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Experience) })))
  );
};
