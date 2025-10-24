import {
  db,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
} from "../lib/firebase";

// Types
export type Review = {
  // Obligatorios
  experienceId: string;
  userId: string;
  rating: number;
  date: string;

  // Opcionales
  comment?: string;
  photos?: string[];
};

export type ReviewDoc = Review & { id: string };

const reviewsCollection = collection(db, "reviews");

// Operaciones CRUD
export const fetchReviews = async (experienceId: string): Promise<ReviewDoc[]> => {
  const qRef = query(reviewsCollection, where("experienceId", "==", experienceId));

  const snap = await getDocs(qRef);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Review) }));
};

export const addReview = async (review: Review): Promise<string> => {
  const ref = await addDoc(reviewsCollection, {
    ...review,
    comment: review.comment ?? "",
    photos: review.photos ?? [],
  } as Review);
  return ref.id;
};

export const updateReview = async (id: string, patch: Partial<Review>) => {
  const ref = doc(db, "reviews", id);
  await updateDoc(ref, patch);
};

export const deleteReview = async (id: string) => {
  const ref = doc(db, "reviews", id);
  await deleteDoc(ref);
};

// Suscripción en tiempo real
export const subscribeReviews = (experienceId: string, cb: (rows: ReviewDoc[]) => void) => {
  const qRef = query(reviewsCollection, where("experienceId", "==", experienceId));
  return onSnapshot(qRef, (snap) =>
    cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Review) })))
  );
};