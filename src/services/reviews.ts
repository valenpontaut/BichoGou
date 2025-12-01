import {
  db,
  storage,
  collection,
  addDoc,
  getDoc,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  updateDoc,
  arrayUnion,
  onSnapshot,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "../lib/firebase";
import { v4 as uuidv4 } from 'uuid';
import 'react-native-get-random-values'; // Necesario para uuid en React Native
import { PetType } from "../features/pet/components/Pet";
import { Image } from "react-native-svg";

/**
 * Servicio de Reviews
 * 
 * Las reviews se almacenan en Firestore:
 * experiences/{experienceId}/reviews/{reviewId, photos: [photoUid1, photoUid2, ...]}
 * 
 * Las fotos se guardan en Firebase Storage:
 * experiences/{experienceId}/reviews/{photoUid}.jpg
 * 
 * En Firestore se guardan los UIDs de las fotos.
 * Al hacer fetch, se convierten automáticamente a URLs para el frontend.
 * 
 * OPERACIONES DISPONIBLES:
 * - createReviewWithPhotos() - Crea review con fotos (revierte todo si falla)
 * - deleteReviewWithPhotos() - Elimina review y fotos
 * - subscribeReviews() - Suscripción en tiempo real a reviews
 * 
 * Ejemplo de uso:
 * ```typescript
 * import { createReviewWithPhotos, fetchReviews } from './services/reviews';
 * 
 * // Crear review
 * const reviewId = await createReviewWithPhotos(
 *   'experience123',
 *   { 
 *     userId: 'user456', 
 *     rating: 5, 
 *     date: new Date().toISOString(),
 *     photos: ['file:///photo1.jpg', 'file:///photo2.jpg'] // URIs locales
 *   }
 * );
 * 
 * // Obtener reviews (photos ya tiene URLs listas para <Image>)
 * const reviews = await fetchReviews('experience123');
 * // <Image source={{ uri: reviews[0].photos[0] }} />
 * 
 * // Eliminar review (pasas la review completa)
 * await deleteReviewWithPhotos('experience123', review5);
 * ```
 */

// Types
export type Review = {
  // Obligatorios
  userId: string;
  rating: number;
  date: string;

  // Opcionales
  comment?: string;
  photos?: string[]; // Array de URLs completas listas para mostrar en el front, en el back se guardan uuids, si vemos que es lento probar guardando las urls directo
};

export type ReviewDoc = Review & { id: string };
export type UserReview = 
  ReviewDoc & { 
    userName: string;
    userPic?: Image; 
  };

// Helper para obtener la subcolección de reviews de una experiencia
const getReviewsCollection = (experienceId: string) => {
  return collection(db, "experiences", experienceId, "reviews");
};

const PICS_URL = {
    frog: require('../../assets/sapito/face.png'),
    fox: require('../../assets/zorrito/face.png'),
    bear: require('../../assets/osito/face.png'),
};

// Agrega info de usuario a las reviews
const mapReviewsWithUserInfo = (reviews: ReviewDoc[]): Promise<UserReview[]> => {
  return Promise.all(
    reviews.map(async (review) => {
      const userRef = doc(db, 'users', review.userId);
      const userSnap = await getDoc(userRef);

      let userData: any;
      
      if (userSnap.exists()) {
        userData = userSnap.data();
      };

      const pic = userData?.pet?.type ? PICS_URL[userData.pet.type  as PetType] : undefined;
      
      return {
        ...review,
        userName: userData ? userData.name : 'Anonimo',
        userPic: pic,
      } as UserReview;
    })
  );
};

/**
 * Extrae el UID de una foto desde su URL de Firebase Storage
 * @param url - URL completa de Firebase Storage
 * @returns UID de la foto (sin extensión)
 */
const extractPhotoUidFromUrl = (url: string): string | null => {
  try {
    // URL ejemplo: https://firebasestorage.googleapis.com/.../experiences%2Fexp123%2Fphoto-uid.jpg?alt=media&token=...
    const decodedUrl = decodeURIComponent(url);
    const parts = decodedUrl.split('/');
    const filename = parts[parts.length - 1].split('?')[0]; // Remover query params
    return filename.replace('.jpg', ''); // Remover extensión
  } catch {
    return null;
  }
};

/**
 * Convierte UIDs de fotos a URLs de descarga
 * @param experienceId - ID de la experiencia
 * @param photoUids - Array de UIDs de fotos
 * @returns Array de URLs de descarga
 */
const getPhotoUrls = async (experienceId: string, photoUids: string[]): Promise<string[]> => {
  const urlPromises = photoUids.map((uid) => {
    const storageRef = ref(storage, `experiences/${experienceId}/reviews/${uid}.jpg`);
    return getDownloadURL(storageRef);
  });
  return Promise.all(urlPromises);
};

/**
 * Convierte un array de reviews con UIDs a reviews con URLs
 * @param experienceId - ID de la experiencia
 * @param reviewsWithUids - Reviews con UIDs en el campo photos
 * @returns Reviews con URLs en el campo photos
 */
const convertReviewUidsToUrls = async (
  experienceId: string,
  reviewsWithUids: ReviewDoc[]
): Promise<ReviewDoc[]> => {
  return Promise.all(
    reviewsWithUids.map(async (review) => {
      const photoUids = review.photos || [];
      const photoUrls = photoUids.length > 0 
        ? await getPhotoUrls(experienceId, photoUids)
        : [];
      
      return {
        ...review,
        photos: photoUrls,
      };
    })
  );
};

// Operaciones CRUD básicas

/**
 * Obtiene las reviews de una experiencia con URLs de fotos listas para mostrar
 * @param experienceId - ID de la experiencia
 * @returns Array de reviews con photos como URLs (listas para <Image>)
 */
export const fetchReviews = async (experienceId: string): Promise<UserReview[]> => {
  const reviewsCollection = getReviewsCollection(experienceId);
  const snap = await getDocs(reviewsCollection);
  
  const reviewsWithUids = snap.docs.map((d) => ({ 
    id: d.id, 
    ...(d.data() as Review) 
  }));
  
  const reviewsWithUrls = await convertReviewUidsToUrls(experienceId, reviewsWithUids);

  return mapReviewsWithUserInfo(reviewsWithUrls);
};

export const addReview = async (experienceId: string, review: Review): Promise<string> => {
  const reviewsCollection = getReviewsCollection(experienceId);
  const ref = await addDoc(reviewsCollection, {
    ...review,
    comment: review.comment ?? "",
    photos: review.photos ?? [],
  } as Review);
  // After creating the review, add the review achievement (tier 1) to the user if they don't have it yet.
  // Grant 120 XP only for the first review achievement.
  try {
    const userId = review.userId;
    if (userId) {
      const userRef = doc(db, 'users', userId);
      try {
        const userSnap = await getDoc(userRef);
        const userData: any = userSnap.exists() ? userSnap.data() : {};
        const currentAchievements: string[] = Array.isArray(userData.achievements) 
          ? userData.achievements 
          : [];
        
        // Only award XP if this is the first time getting review-1
        const alreadyHasReview1 = currentAchievements.includes('review-1');
        
        if (!alreadyHasReview1) {
          // User is getting review-1 for the first time, award 120 XP
          const currentXp = typeof userData.xp === 'number' ? userData.xp : 0;
          const xpAward = 120; // XP for review-1 achievement
          const newXp = currentXp + xpAward;

          if (!userSnap.exists()) {
            // User doc doesn't exist yet
            await setDoc(userRef, { achievements: ['review-1'], xp: newXp }, { merge: true });
            console.log('[addReview] created user doc and set achievements with review-1 (+120 XP) for', userId);
          } else {
            if (!Array.isArray(userData.achievements)) {
              // Field missing or wrong type: set it explicitly
              await updateDoc(userRef, { achievements: ['review-1'], xp: newXp });
              console.log('[addReview] initialized achievements field with review-1 (+120 XP) for', userId);
            } else {
              // Normal case: add id idempotently
              await updateDoc(userRef, { achievements: arrayUnion('review-1'), xp: newXp });
              console.log('[addReview] granted review-1 achievement (arrayUnion) and +120 XP to', userId);
            }
          }
        } else {
          // Already has review-1, just add the achievement array if it doesn't exist
          if (!Array.isArray(userData.achievements)) {
            await updateDoc(userRef, { achievements: ['review-1'] });
            console.log('[addReview] ensured achievements field exists for', userId);
          }
        }
      } catch (e) {
        console.warn('[addReview] failed to add review achievement for user', userId, e);
      }
    }
  } catch (err) {
    console.warn('[addReview] non-fatal error while granting review achievement', err);
  }

  return ref.id;
};

export const deleteReview = async (experienceId: string, reviewId: string) => {
  const ref = doc(db, "experiences", experienceId, "reviews", reviewId);
  await deleteDoc(ref);
};

// Suscripción en tiempo real

/**
 * Suscripción en tiempo real con URLs de fotos listas para mostrar
 * @param experienceId - ID de la experiencia
 * @param cb - Callback que recibe reviews con photos como URLs
 * @returns Función para cancelar la suscripción
 */
export const subscribeReviews = (experienceId: string, cb: (rows: UserReview[]) => void) => {
  const reviewsCollection = getReviewsCollection(experienceId);
  
  return onSnapshot(reviewsCollection, async (snap) => {
    const reviewsWithUids = snap.docs.map((d) => ({ 
      id: d.id, 
      ...(d.data() as Review) 
    }));
    
    const reviewsWithUrls = await convertReviewUidsToUrls(experienceId, reviewsWithUids);

    mapReviewsWithUserInfo(reviewsWithUrls).then((finalReviews) => {
      cb(finalReviews);
    });
  });
}

// Funciones para manejo de fotos en Storage
/**
 * Sube una foto a Firebase Storage para una review
 * @param experienceId - ID de la experiencia
 * @param photoUri - URI local de la foto (puede ser desde la galería o cámara)
 * @param photoUid - UID único para la foto (generado con uuid.v4())
 * @returns UID de la foto subida (se guarda en Firestore)
 * 
 * NOTA: El photoUid (UUID v4) garantiza unicidad global. La probabilidad de colisión
 * es de 1 en 5.3×10^36, prácticamente imposible incluso con millones de usuarios.
 */
export const uploadReviewPhoto = async (
  experienceId: string,
  photoUri: string,
  photoUid: string
): Promise<string> => {
  // Convertir la URI en un blob para subirlo
  const response = await fetch(photoUri);
  const blob = await response.blob();
  
  // Crear referencia al storage en la ruta: experiences/{experienceId}/reviews/{photoUid}.jpg
  const storageRef = ref(storage, `experiences/${experienceId}/reviews/${photoUid}.jpg`);
  
  // Subir el archivo
  await uploadBytes(storageRef, blob);
  
  // Retornar el UID (se guardará en Firestore, no la URL)
  return photoUid;
};

/**
 * Elimina una foto de Firebase Storage
 * @param experienceId - ID de la experiencia
 * @param photoUid - UID de la foto a eliminar
 */
export const deleteReviewPhoto = async (
  experienceId: string,
  photoUid: string
): Promise<void> => {
  const storageRef = ref(storage, `experiences/${experienceId}/reviews/${photoUid}.jpg`);
  await deleteObject(storageRef);
};

/**
 * Sube múltiples fotos para una review
 * @param experienceId - ID de la experiencia
 * @param photoUris - Array de URIs locales de las fotos
 * @returns Array de UIDs de las fotos subidas
 */
export const uploadReviewPhotos = async (
  experienceId: string,
  photoUris: string[]
): Promise<string[]> => {
  const uploadPromises = photoUris.map((uri) => {
    const uid = uuidv4();
    return uploadReviewPhoto(experienceId, uri, uid);
  });
  
  return Promise.all(uploadPromises);
};

// Operaciones atómicas

/**
 * Crea una review con fotos de forma atómica
 * Si falla la subida de fotos o la creación de la review, se revierten todos los cambios
 * @param experienceId - ID de la experiencia
 * @param review - Datos de la review (con photos como URIs locales: ['file:///...'])
 * @returns ID de la review creada
 */
export const createReviewWithPhotos = async (
  experienceId: string,
  review: Review
): Promise<string> => {
  const uploadedPhotoUids: string[] = [];
  let reviewId: string | null = null;

  try {
    // 1. Subir todas las fotos y guardar sus UIDs
    const photoUris = review.photos || [];
    for (const uri of photoUris) {
      const uid = uuidv4();
      await uploadReviewPhoto(experienceId, uri, uid);
      uploadedPhotoUids.push(uid);
    }

    // 2. Crear la review con los UIDs de las fotos
    reviewId = await addReview(experienceId, {
      ...review,
      photos: uploadedPhotoUids,
    });

    return reviewId;
  } catch (error) {
    // Si algo falló, limpiar todas las fotos subidas
    console.error('Error creando review con fotos, revertiendo cambios...', error);
    
    // Eliminar fotos subidas en paralelo
    const cleanupPromises = uploadedPhotoUids.map((uid) =>
      deleteReviewPhoto(experienceId, uid).catch((err) =>
        console.error(`Error eliminando foto ${uid}:`, err)
      )
    );
    await Promise.all(cleanupPromises);

    // Si se creó la review pero falló algo después (edge case), eliminarla también
    if (reviewId) {
      try {
        await deleteReview(experienceId, reviewId);
      } catch (deleteError) {
        console.error('Error eliminando review:', deleteError);
      }
    }

    // Re-lanzar el error original
    throw error;
  }
};

/**
 * Elimina una review y todas sus fotos de forma atómica
 * @param experienceId - ID de la experiencia
 * @param review - Review completa a eliminar (con id y photos)
 */
export const deleteReviewWithPhotos = async (
  experienceId: string,
  review: ReviewDoc
): Promise<void> => {
  const deletedPhotoUids: string[] = [];
  let wasReviewDeleted = false;

  try {
    // 1. Eliminar todas las fotos primero (extraer UIDs de las URLs)
    const photoUrls = review.photos || [];
    for (const url of photoUrls) {
      const uid = extractPhotoUidFromUrl(url);
      if (uid) {
        await deleteReviewPhoto(experienceId, uid);
        deletedPhotoUids.push(uid);
      }
    }

    // 2. Eliminar la review
    await deleteReview(experienceId, review.id);
    wasReviewDeleted = true;
  } catch (error) {
    console.error('Error eliminando review con fotos:', error);
    
    // Nota: No podemos revertir la eliminación de fotos de Storage fácilmente
    // En un sistema de producción, considera implementar soft-deletes o backups
    if (deletedPhotoUids.length > 0 && !wasReviewDeleted) {
      console.error(
        'Las fotos fueron eliminadas pero la review no:',
        deletedPhotoUids,
        'Considere implementar soft-deletes o backups'
      );
    }

    throw error;
  }
};