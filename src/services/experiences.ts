import {
  db,
  collection,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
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
  arrayUnion,
  arrayRemove,
  documentId
} from "../lib/firebase";

export type ExperienceCore = {
  title: string;
  description: string;
  userId: string;
};

// Tipo flexible para ubicación que acepta diferentes formatos de coordenadas
export type LocationData = {
  name?: string;
  // Formato estándar de la app
  lat?: number;
  long?: number;
  // Formatos alternativos que pueden venir de Firestore o APIs externas
  latitude?: number;
  longitude?: number;
  lng?: number;
};

export type ExperienceDetails = {
  startTime: string; 
  endTime: string
  daysOfWeek?: number[]; 
  location?: LocationData;
  type: ExperienceType ; 
  photos?: string[];
  rating?: number;
  reviewsCount: number;
  scheduleText?: string;
  time?: string;
};


export type ExperienceType = 
  | { 
      type: "evento" ; 
      dateRange: string[]; 
    }  
  | { 
      type: "actividad";  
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


/**
 * Fetch multiple experiences by their IDs.
 * Firestore 'in' queries are limited to 10 items per query,
 * so this function splits the IDs into batches if needed.
 * 
 * @param ids - Array of experience IDs to fetch
 * @returns Array of ExperienceDoc objects (only existing documents)
 */
export const fetchExperiencesByIds = async (ids: string[]): Promise<ExperienceDoc[]> => {
  if (ids.length === 0) return [];

  // Remove duplicates
  const uniqueIds = [...new Set(ids)];
  
  // Firestore 'in' operator supports max 10 items per query
  const BATCH_SIZE = 10;
  const batches: string[][] = [];
  
  for (let i = 0; i < uniqueIds.length; i += BATCH_SIZE) {
    batches.push(uniqueIds.slice(i, i + BATCH_SIZE));
  }

  // Execute all batch queries in parallel
  const batchPromises = batches.map(async (batch) => {
    const q = query(
      experiencesCollection,
      where(documentId(), "in", batch)
    );
    const snapshot = await getDocs(q);
    const experiences: ExperienceDoc[] = [];
    
    for (const docSnap of snapshot.docs) {
      const id = docSnap.id;
      const thumbnailUrl = await getThumbnailUrl(id).catch(() => undefined);
      experiences.push({ id, thumbnailUrl, ...(docSnap.data() as Experience) });
    }
    
    return experiences;
  });

  const results = await Promise.all(batchPromises);
  return results.flat();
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

// -------------------------
// Saved experiences helpers
// -------------------------

/**
 * Mark an experience as saved for a user.
 * Uses arrayUnion so it's idempotent. If the user document doesn't exist,
 * falls back to setDoc(..., { savedExperiences: [id] }, { merge: true }).
 */
export const saveExperienceForUser = async (userId: string, experienceId: string) => {
  const userRef = doc(db, "users", userId);
  try {
    console.log('[saveExperienceForUser] updateDoc arrayUnion', userId, experienceId);
    await updateDoc(userRef, { savedExperiences: arrayUnion(experienceId) });
  } catch (e) {
    // If updateDoc fails because the doc doesn't exist, create it with merge
    console.warn('[saveExperienceForUser] updateDoc failed, trying setDoc with merge', e);
    try {
      await setDoc(userRef, { savedExperiences: [experienceId] }, { merge: true });
      console.log('[saveExperienceForUser] setDoc merge succeeded', userId, experienceId);
    } catch (err) {
      console.error('[saveExperienceForUser] setDoc merge failed', err);
      throw err;
    }
  }
};

export const unsaveExperienceForUser = async (userId: string, experienceId: string) => {
  const userRef = doc(db, "users", userId);
  try {
    console.log('[unsaveExperienceForUser] updateDoc arrayRemove', userId, experienceId);
    await updateDoc(userRef, { savedExperiences: arrayRemove(experienceId) });
  } catch (e) {
    // If doc doesn't exist or other error, ignore - result is already 'unsaved'
    console.warn('[unsaveExperienceForUser] failed (non-fatal)', e);
  }
};

/**
 * Toggle saved state. Returns true if saved after operation, false otherwise.
 */
export const toggleSavedExperience = async (userId: string, experienceId: string): Promise<boolean> => {
  const userRef = doc(db, "users", userId);
  const snap = await getDoc(userRef);
  const current: any = snap.exists() ? snap.data() : {};
  const arr: string[] = Array.isArray(current.savedExperiences) ? current.savedExperiences : [];
  const isSaved = arr.includes(experienceId);
  if (isSaved) {
    await unsaveExperienceForUser(userId, experienceId);
    return false;
  } else {
    await saveExperienceForUser(userId, experienceId);
    return true;
  }
};

/**
 * Fetch all saved experiences for a specific user.
 * First retrieves the user document to get the list of saved experience IDs,
 * then fetches the full experience documents.
 * 
 * @param userId - The user ID to fetch saved experiences for
 * @returns Array of full ExperienceDoc objects that the user has saved
 */
export const fetchSavedExperiencesForUser = async (userId: string): Promise<ExperienceDoc[]> => {
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);
  
  if (!userSnap.exists()) {
    return [];
  }
  
  const userData = userSnap.data();
  const savedExperienceIds: string[] = Array.isArray(userData.savedExperiences) 
    ? userData.savedExperiences 
    : [];
  
  if (savedExperienceIds.length === 0) {
    return [];
  }
  
  return fetchExperiencesByIds(savedExperienceIds);
};