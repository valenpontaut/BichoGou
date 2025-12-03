/**
 * Servicio de Reviews adaptado para scripts de Node.js
 * Re-exporta todas las funciones pero usando firebase-node en vez de firebase
 */

import { db, storage, collection, addDoc, getDocs, deleteDoc, doc, onSnapshot, ref, uploadBytes, getDownloadURL, deleteObject } from '../firebase-node.js';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';

// Types
export type Review = {
  // Obligatorios
  userId: string;
  rating: number;
  date: string;

  // Opcionales
  comment?: string;
  photos?: string[];
};

export type ReviewDoc = Review & { id: string };

// Helper para obtener la subcolección de reviews de una experiencia
const getReviewsCollection = (experienceId: string) => {
  return collection(db, "experiences", experienceId, "reviews");
};

/**
 * Extrae el UID de una foto desde su URL de Firebase Storage
 */
const extractPhotoUidFromUrl = (url: string): string | null => {
  try {
    const decodedUrl = decodeURIComponent(url);
    const parts = decodedUrl.split('/');
    const filename = parts[parts.length - 1].split('?')[0];
    return filename.replace('.jpg', '');
  } catch {
    return null;
  }
};

/**
 * Convierte UIDs de fotos a URLs de descarga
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

/**
 * Obtiene las reviews de una experiencia con URLs de fotos listas para mostrar
 */
export const fetchReviews = async (experienceId: string): Promise<ReviewDoc[]> => {
  const reviewsCollection = getReviewsCollection(experienceId);
  const snap = await getDocs(reviewsCollection);
  
  const reviewsWithUids = snap.docs.map((d) => ({ 
    id: d.id, 
    ...(d.data() as Review) 
  }));
  
  return convertReviewUidsToUrls(experienceId, reviewsWithUids);
};

export const addReview = async (experienceId: string, review: Review): Promise<string> => {
  const reviewsCollection = getReviewsCollection(experienceId);
  const ref = await addDoc(reviewsCollection, {
    ...review,
    comment: review.comment ?? "",
    photos: review.photos ?? [],
  } as Review);
  return ref.id;
};

export const deleteReview = async (experienceId: string, reviewId: string) => {
  const refDoc = doc(db, "experiences", experienceId, "reviews", reviewId);
  await deleteDoc(refDoc);
};

/**
 * Sube una foto a Firebase Storage para una review
 */
export const uploadReviewPhoto = async (
  experienceId: string,
  photoUri: string,
  photoUid: string
): Promise<string> => {
  // En Node.js, photoUri puede ser file:// o una ruta absoluta
  let filePath = photoUri;
  if (photoUri.startsWith('file://')) {
    filePath = photoUri.replace('file://', '');
  }
  
  // Leer el archivo directamente desde el sistema de archivos
  const buffer = fs.readFileSync(filePath);
  const blob = new Blob([buffer]);
  
  const storageRef = ref(storage, `experiences/${experienceId}/reviews/${photoUid}.jpg`);
  await uploadBytes(storageRef, blob);
  
  return photoUid;
};

/**
 * Elimina una foto de Firebase Storage
 */
export const deleteReviewPhoto = async (
  experienceId: string,
  photoUid: string
): Promise<void> => {
  const storageRef = ref(storage, `experiences/${experienceId}/reviews/${photoUid}.jpg`);
  await deleteObject(storageRef);
};

/**
 * Crea una review con fotos de forma atómica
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
    console.error('Error creando review con fotos, revertiendo cambios...', error);
    
    const cleanupPromises = uploadedPhotoUids.map((uid) =>
      deleteReviewPhoto(experienceId, uid).catch((err) =>
        console.error(`Error eliminando foto ${uid}:`, err)
      )
    );
    await Promise.all(cleanupPromises);

    if (reviewId) {
      try {
        await deleteReview(experienceId, reviewId);
      } catch (deleteError) {
        console.error('Error eliminando review:', deleteError);
      }
    }

    throw error;
  }
};

/**
 * Elimina una review y todas sus fotos de forma atómica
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
