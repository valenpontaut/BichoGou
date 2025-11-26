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
  limit,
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
import { applyExperienceEffectsToPet } from "../features/pet/petEffects";
import { UserPreferences } from "./user";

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
  startTime?: string; 
  endTime?: string;
  daysOfWeek?: number[]; 
  location?: LocationData;
  type?: ExperienceType ; 
  photos?: string[];
  rating?: number;
  reviewsCount: number;
  scheduleText?: string;
  time?: string;
  // Categorías temáticas de la experiencia (ej: Gastronomía, Deporte, Naturaleza...)
  categories?: string[];
  // Código alfanumérico corto (5 caracteres) usado para marcar una experiencia como "completa"
  completionCode?: string;
  // Fecha simple opcional (legacy field used by some callers)
  date?: string;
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

export const addExperience = async (experience: ExperienceCore & ExperienceDetails, imageUri?: string): Promise<{ id: string; completionCode?: string | null }> => {
  let thumbnailUrl: string | undefined;

  // Helper to generate a random 5-char alphanumeric code
  const generateCode = (len = 5) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let out = '';
    for (let i = 0; i < len; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  };

  // Try to produce a unique code by querying existing docs with the same code.
  const makeUniqueCode = async (attempts = 10) => {
    for (let i = 0; i < attempts; i++) {
      const candidate = generateCode(5);
      const q = query(experiencesCollection, where('completionCode', '==', candidate), limit(1));
      const snap = await getDocs(q);
      if (snap.empty) return candidate;
    }
    throw new Error('Could not generate unique completion code');
  };

  let completionCode: string | undefined;
  try {
    completionCode = await makeUniqueCode(10);
    console.log('[addExperience] generated completionCode=', completionCode);
  } catch (e) {
    console.warn('Failed to generate unique completion code, continuing without code', e);
    completionCode = undefined;
  }

  const experienceRef = await addDoc(experiencesCollection, {
    ...experience,
    photos: experience.photos ?? [],
    rating: experience.rating ?? 5,
    reviewsCount: experience.reviewsCount ?? 0,
    completionCode,
  } as Experience);

  // Grant publish achievement tier 1 to the experience owner (first publish)
  // Grant 120 XP only for the first publish achievement.
  try {
    const ownerId = experience.userId;
    if (ownerId) {
      const userRef = doc(db, 'users', ownerId);
      try {
        const userSnap = await getDoc(userRef);
        const userData: any = userSnap.exists() ? userSnap.data() : {};
        const currentAchievements: string[] = Array.isArray(userData.achievements) 
          ? userData.achievements 
          : [];
        
        // Only award XP if this is the first time getting publish-1
        const alreadyHasPublish1 = currentAchievements.includes('publish-1');
        
        if (!alreadyHasPublish1) {
          // User is getting publish-1 for the first time, award 120 XP
          const currentXp = typeof userData.xp === 'number' ? userData.xp : 0;
          const xpAward = 120; // XP for publish-1 achievement
          const newXp = currentXp + xpAward;

          if (!userSnap.exists()) {
            await setDoc(userRef, { achievements: ['publish-1'], xp: newXp }, { merge: true });
            console.log('[addExperience] created user doc and set achievements with publish-1 (+120 XP) for', ownerId);
          } else {
            if (!Array.isArray(userData.achievements)) {
              // Field missing or wrong type: set it explicitly
              await updateDoc(userRef, { achievements: ['publish-1'], xp: newXp });
              console.log('[addExperience] initialized achievements field with publish-1 (+120 XP) for', ownerId);
            } else {
              // Normal case: add id idempotently
              await updateDoc(userRef, { achievements: arrayUnion('publish-1'), xp: newXp });
              console.log('[addExperience] granted publish-1 achievement (arrayUnion) and +120 XP to', ownerId);
            }
          }
        } else {
          // Already has publish-1, just add the achievement array if it doesn't exist
          if (!Array.isArray(userData.achievements)) {
            await updateDoc(userRef, { achievements: ['publish-1'] });
            console.log('[addExperience] ensured achievements field exists for', ownerId);
          }
        }
      } catch (e) {
        console.warn('[addExperience] failed to add publish achievement for user', ownerId, e);
      }
    }
  } catch (err) {
    console.warn('[addExperience] non-fatal error while granting publish achievement', err);
  }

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
  return { id: experienceRef.id, completionCode };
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

/**
 * Fetch completed experiences for a specific user (similar to savedExperiences).
 */
export const fetchCompletedExperiencesForUser = async (userId: string): Promise<ExperienceDoc[]> => {
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) return [];
  const userData = userSnap.data();
  const raw: any[] = Array.isArray(userData.completedExperiences) ? userData.completedExperiences : [];
  // Support both legacy string ids and new { id, at } entries
  const completedIds: string[] = raw.map((x) => (typeof x === 'string' ? x : (x && x.id ? String(x.id) : null))).filter(Boolean) as string[];
  if (completedIds.length === 0) return [];
  return fetchExperiencesByIds(completedIds);
};

export const fetchCompletedExperiencesMetaForUser = async (
  userId: string
): Promise<Record<string, string[]>> => {
  const userRef = doc(db, 'users', userId);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return {};
  const data: any = snap.data();
  const raw: any[] = Array.isArray(data.completedExperiences)
    ? data.completedExperiences
    : [];
  const out: Record<string, string[]> = {};
  for (const entry of raw) {
    if (!entry || !entry.id) continue;
    const id = String(entry.id);
    const at = entry.at ? String(entry.at) : null;
    if (!out[id]) out[id] = [];
    if (at) out[id].push(at);
  }
  return out;
};


/**
 * Verify a completion code for an experience and mark it completed for the user.
 * Returns true when the code matches and the user was recorded as having completed it.
 * Returns false when the code is incorrect or the experience has no completion code.
 */
export type CompletionResult = {
  success: boolean;
  awardedXp?: number;
  newUserXp?: number;
  updatedPet?: any | null;
  awardedCoins?: number;
};

/*
 - Completa experiencia con codigo -> puede implicar + XP 
 - Completa logro si se consiguio -> puede implicar + XP 
 - Updatea la mascota con nuevo Xp 
*/ 
export const completeExperienceWithCode = async (
  userId: string,
  experienceId: string,
  code: string
): Promise<CompletionResult> => {
  const expRef = doc(db, "experiences", experienceId);
  const expSnap = await getDoc(expRef);
  if (!expSnap.exists()) {
    console.warn('[completeExperienceWithCode] experience not found', experienceId);
    return { success: false };
  }
  const data = expSnap.data() as Experience;
  const storedCode = (data.completionCode ?? null) as string | null;
  if (!storedCode) {
    console.warn('[completeExperienceWithCode] no completionCode set for', experienceId);
    return { success: false };
  }

  if (!code || storedCode.trim().toLowerCase() !== code.trim().toLowerCase()) {
    console.log('[completeExperienceWithCode] provided code does not match', { experienceId, provided: code, expected: storedCode });
    return { success: false };
  }
  const userRef = doc(db, "users", userId);

  // Determine XP to award. Experiences may optionally define `xpOnComplete` or legacy `pointsOnComplete`.
  const awardedXp = typeof (data as any).xpOnComplete === 'number'
    ? (data as any).xpOnComplete
    : (typeof (data as any).pointsOnComplete === 'number' ? (data as any).pointsOnComplete : 10);

  // Determine coins to award (random between 1-5, or custom value if defined)
  const awardedCoins = typeof (data as any).coinsOnComplete === 'number'
    ? (data as any).coinsOnComplete
    : Math.floor(Math.random() * 5) + 1; // Random integer between 1 and 5

  // Read current user doc to fetch XP, coins and pet
  const userSnap = await getDoc(userRef);
  const userData: any = userSnap.exists() ? userSnap.data() : {};
  const currentXp = typeof userData.xp === 'number' ? userData.xp : 0;
  const currentCoins = typeof userData.coins === 'number' ? userData.coins : 0;
  let newUserXp = currentXp + awardedXp;
  let newUserCoins = currentCoins + awardedCoins;

  // Linear XP -> Level conversion: 100 XP por nivel (nivel 1 = 0..99 XP)
  const XP_PER_LEVEL = 20;
  const computeLevelFromXp = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
  const newLevel = computeLevelFromXp(newUserXp);

  // Preserve the experience categories at the moment of completion so we can
  // query/display them later without fetching the original experience.
  const categoriesList: string[] = Array.isArray(data.categories) ? data.categories : [];
  const nowIso = new Date().toISOString();
  const completedEntry = { id: experienceId, at: nowIso, categories: categoriesList };
  
  // STEP 1: Persist experience completion, XP and coins (without pet yet)
  try {
    const patch: Record<string, any> = {
      completedExperiences: arrayUnion(completedEntry),
      xp: newUserXp,
      coins: newUserCoins,
    };
    await updateDoc(userRef, patch);
  } catch (e) {
    try {
      const base: any = {
        completedExperiences: [completedEntry],
        xp: newUserXp,
        coins: newUserCoins,
      };
      await setDoc(userRef, base, { merge: true });
    } catch (err) {
      console.error('[completeExperienceWithCode] failed to persist completedExperiences/xp/coins for user', userId, err);
      throw err;
    }
  }

  // Also add the user id to the experience's completedBy array (optional helpful trace)
  try {
    await updateDoc(expRef, { completedBy: arrayUnion(userId) });
  } catch (e) {
    console.warn('[completeExperienceWithCode] failed to update experience.completedBy (non-fatal)', e);
  }

  // STEP 2: Check and unlock achievements based on completed experiences
  let achievementXpGained = 0;
  let unlockedAchievements: string[] = [];
  try {
    const result = await checkAndUnlockAchievements(userId, true).catch(e => {
      console.warn('[completeExperienceWithCode] achievement check failed (non-fatal)', e);
      return undefined;
    });
    
    if (result && typeof result === 'object') {
      achievementXpGained = result.totalXpGained ?? 0;
      unlockedAchievements = result.newAchievements ?? [];
      
      // If there are new achievements, update XP and achievements in DB
      if (achievementXpGained > 0) {
        newUserXp += achievementXpGained;        
        try {
          await updateDoc(userRef, {
            achievements: unlockedAchievements,
            xp: newUserXp
          });
        } catch (e) {
          console.warn('[completeExperienceWithCode] failed to update achievements after unlock (non-fatal)', e);
        }
      }
    }
  } catch (e) {
    console.warn('[completeExperienceWithCode] failed to check achievements (non-fatal)', e);
  }

  // STEP 3: Prepare and persist pet update if present (after XP is finalized)
  console.log('[completeExperienceWithCode] Step 3: updating pet with final XP');
  
  // Recalculate level with final XP (may have increased from achievements in Step 2)
  const finalLevel = computeLevelFromXp(newUserXp);
  
  let updatedPet: any | null = null;
  const petData: any = userData.pet ?? null;
  if (petData) {
    try {
      const { updatedPet: petAfter } = applyExperienceEffectsToPet(petData, categoriesList, nowIso);
      updatedPet = petAfter;
      
      // Write pet with final XP value and recalculated level
      const petToWrite = { ...updatedPet } as any;
      if (typeof petToWrite.xp !== 'undefined') delete petToWrite.xp;
      petToWrite.level = typeof finalLevel === 'number' ? finalLevel : petToWrite.level;
      
      await updateDoc(userRef, { pet: petToWrite });
      console.log('[completeExperienceWithCode] successfully updated pet', { finalLevel, totalXp: newUserXp });
    } catch (e) {
      console.warn('[completeExperienceWithCode] failed to apply experience effects to pet (non-fatal)', e);
      const currentHappiness = typeof petData.happiness === 'number' ? petData.happiness : 0;
      const newHappiness = Math.min(100, currentHappiness + 5);
      updatedPet = { ...petData, happiness: newHappiness,  xp: newUserXp,  updatedAt: nowIso };
      
      try {
        const petToWrite = { ...updatedPet } as any;
        if (typeof petToWrite.xp !== 'undefined') delete petToWrite.xp;
        petToWrite.level = typeof finalLevel === 'number' ? finalLevel : petToWrite.level;
        await updateDoc(userRef, { pet: petToWrite });
      } catch (err) {
        console.warn('[completeExperienceWithCode] failed to persist fallback pet update (non-fatal)', err);
      }
    }
  }

  console.log('[completeExperienceWithCode] success', { userId, experienceId, awardedXp, awardedCoins, achievementXpGained, totalXp: newUserXp, totalCoins: newUserCoins });
  return { success: true, awardedXp, newUserXp, updatedPet, awardedCoins };
};

/**
 * Check and unlock achievements for a user based on completed experiences.
 * Verifies 'do exp' achievements by checking if user has enough completed
 * experiences in each category to unlock each achievement medal.
 * When an achievement is unlocked, adds its XP to the user's total XP.
 * 
 * @param userId - User ID to check achievements for
 * @returns Object with newAchievements array and totalXpGained number
 */
export const checkAndUnlockAchievements = async (userId: string, skipPersist: boolean = false): Promise<{ newAchievements: string[]; totalXpGained: number } | void> => {
  try {
    // Import spriteData with achievements data
    const { spriteData } = await import('../features/achievements/achievement');
    
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      return;
    }
    
    const userData: any = userSnap.data();
    
    // Get completed experiences with categories
    const completed: any[] = Array.isArray(userData.completedExperiences) 
      ? userData.completedExperiences 
      : [];
    
    // Get current achievements (array of achievement IDs)
    // Create the field if it doesn't exist
    const currentAchievements: string[] = Array.isArray(userData.achievements)
      ? userData.achievements
      : [];
    
    if (!Array.isArray(userData.achievements) && !skipPersist) {
      await updateDoc(userRef, { achievements: [] });
    }
    
    const newAchievements = [...currentAchievements];
    let hasChanges = false;
    let totalXpGained = 0;
    
    // Check 'do exp' achievements by category
    const doExpData = spriteData['do exp'] as any;
    const categories = Object.keys(doExpData) as string[];
    
    for (const category of categories) {
      const achievementsInCategory = doExpData[category] as any[];
      
      // Count how many completed experiences have this category
      const countInCategory = completed.filter((entry: any) => {
        const cats = Array.isArray(entry.categories) ? entry.categories : [];
        return cats.includes(category);
      }).length;
            
      // Check each achievement in this category
      achievementsInCategory.forEach((achievement: any, index: number) => {
        const achievementId = `doexp-${category}-${index}`;
        
        // Skip if user already has this achievement
        if (currentAchievements.includes(achievementId)) {
          return;
        }
        
        const requiredQuantity = achievement.quantity;
        
        // If user has enough experiences and hasn't unlocked this yet
        if (countInCategory >= requiredQuantity) {
          newAchievements.push(achievementId);
          hasChanges = true;
          const achievementXp = typeof achievement.xp === 'number' ? achievement.xp : 0;
          totalXpGained += achievementXp;
          console.log('[checkAndUnlockAchievements] unlocked', achievementId, { category, requiredQuantity, countInCategory, xpAwarded: achievementXp });
        }
      });
    }
    
    // Only persist if there are changes AND not being called from completeExperienceWithCode (skipPersist=false)
    if (hasChanges && !skipPersist) {
      const currentUserXp = typeof userData.xp === 'number' ? userData.xp : 0;
      const newUserXp = currentUserXp + totalXpGained;
      await updateDoc(userRef, { 
        achievements: newAchievements,
        xp: newUserXp 
      });
      console.log('[checkAndUnlockAchievements] updated achievements and xp for', userId, { totalXpGained, newUserXp });
    }
      
    return { newAchievements, totalXpGained };
  } catch (e) {
    console.error('[checkAndUnlockAchievements] error', e);
  }
};

// Recomendaciones diarias de experiencias
function randomIndex(max: number) {
  return Math.floor(Math.random() * (max + 1));
}

export const fetchAnyRecommendation = async (preferences: UserPreferences): Promise<ExperienceDoc | null> => {

  if(preferences.interests?.length === 0 && preferences.maxDistance === 0) {
    return null;
  }

  const qRef = query(experiencesCollection, where("categories", "array-contains-any", preferences.interests));
  var snap = await getDocs(qRef);
  if (snap.docs.length === 0) return null;
  
  const selected = snap.docs[randomIndex(snap.docs.length - 1)];
  return {
    id: selected.id,
    ...(selected.data() as Experience)
  }
}