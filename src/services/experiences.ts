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
  storage,
  ref,
  listAll,
  getDownloadURL,
  getMetadata,
  uploadBytes,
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

export type Experience = ExperienceCore & ExperienceDetails & {
  thumbnailUrl?: string;
};
export type ExperienceDoc = Experience & { id: string; thumbnailUrl?: string };

const experiencesCollection = collection(db, "experiences");

export const fetchExperiences = async (userId?: string): Promise<ExperienceDoc[]> => {
  const qRef = userId
    ? query(experiencesCollection, where("userId", "==", userId))
    : query(experiencesCollection);

  var snap = await getDocs(qRef);
  return snap.docs.map(docSnap => ({
    id: docSnap.id,
    ...(docSnap.data() as Experience)
  }));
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

export const addExperience = async (experience: ExperienceCore & ExperienceDetails, imageUri?: string): Promise<string> => {
  let thumbnailUrl: string | undefined;
  
  const experienceRef = await addDoc(experiencesCollection, {
    ...experience,
    photos: experience.photos ?? [],
    rating: experience.rating ?? 5,
    reviewsCount: experience.reviewsCount ?? 0,
  } as Experience);
  
  const thumbnailRef = ref(storage, `experiences/${experienceRef.id}/thumbnail.jpg`);
  if (imageUri) {
    const thumbnailRef = ref(storage, `experiences/${experienceRef.id}/thumbnail.jpg`);
    const blob = await (await fetch(imageUri)).blob();
    await uploadBytes(thumbnailRef, blob);
    thumbnailUrl = await getDownloadURL(thumbnailRef);
    await updateDoc(doc(db, "experiences", experienceRef.id), {
      thumbnailUrl
    });
  }
  return experienceRef.id;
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

export const getImageUrls = async (experience_id: string): Promise<string[]> => {
  const listRef = ref(storage, `experiences/${experience_id}`);
  const photos = await listAll(listRef);
  const urls = await Promise.all(photos.items.map((item) => getDownloadURL(item)));
  return urls;
};

export const getThumbnailUrl = async (experience_id: string): Promise<string> => {
  const thumbnailRef = ref(storage, `experiences/${experience_id}/thumbnail.jpg`);
  try {
    const metadata = await getMetadata(thumbnailRef);
    if (metadata) {
      const url = await getDownloadURL(thumbnailRef);
      return url;
    } else {
      throw new Error("No thumbnail found");
    }
  } catch (e) {
    // Fallback: return first image as thumbnail
    const listRef = ref(storage, `experiences/${experience_id}`);
    const photos = await listAll(listRef);
    if (photos.items.length === 0) throw new Error("No photos found");
    const url = await getDownloadURL(photos.items[0]);
    return url;
  }
};