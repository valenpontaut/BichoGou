import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db, doc, getDoc, onAuthStateChanged } from '../../../lib/firebase';

export type PetType = 'bear' | 'fox' | 'frog';

export type PetRecord = {
  name: string;
  type: PetType;
  level?: number;
  xp?: number;
  stats?: Record<string, number>;
  createdAt?: string;
  // runtime values (may be updated by usePetState)
  happiness?: number;
  energy?: number;
  mood?: 'happy' | 'neutral' | 'excited' | 'sleepy';
};

type PetContextValue = {
  pet?: PetRecord;
  // accept partial updates (so callers can call setPet({ name, type }))
  setPet: (p: Partial<PetRecord>) => void;
};

const PetContext = createContext<PetContextValue | undefined>(undefined);

export const PetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pet, setPetState] = useState<PetRecord | undefined>(undefined);
  // Track whether we've finished the initial load
  const [ready, setReady] = useState(false);

  // When auth state changes, load the pet for that user (Firestore -> local cache).
  // Use a per-UID AsyncStorage key so different users don't overwrite each other's cached pet.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          const uid = user.uid;
          const localKey = `bichogou_pet_${uid}`;

          // Try local cache first (fast UI), then overwrite with Firestore if available.
          try {
            const raw = await AsyncStorage.getItem(localKey);
            if (raw) {
              const parsed = JSON.parse(raw) as PetRecord;
              setPetState(parsed);
            }
          } catch (e) {
            console.warn('Failed to load local pet cache for user', uid, e);
          }

          // Fetch authoritative pet from Firestore and persist locally
          try {
            const userDoc = await getDoc(doc(db, 'users', uid));
            if (userDoc.exists()) {
              const data = (userDoc.data() as any).pet as PetRecord | undefined;
              if (data) {
                setPetState(data);
                await AsyncStorage.setItem(localKey, JSON.stringify(data));
              }
            }
          } catch (e) {
            console.warn('Fallo al recuperar la mascota desde Firestore', e);
          }
        } else {
          // No authenticated user: load generic guest cache (older behavior)
          try {
            const raw = await AsyncStorage.getItem('bichogou_pet');
            if (raw) {
              const parsed = JSON.parse(raw) as PetRecord;
              setPetState(parsed);
            } else {
              setPetState(undefined);
            }
          } catch (e) {
            console.warn('Failed to load guest pet cache', e);
            setPetState(undefined);
          }
        }
      } finally {
        setReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const setPet = async (p: Partial<PetRecord>) => {
    // merge with existing so callers can provide partial updates
    setPetState((prev) => {
      const next = { ...(prev ?? {}), ...p } as PetRecord;
      // Persist to per-user cache when possible, otherwise fall back to guest key
      (async () => {
        try {
          const uid = auth.currentUser?.uid;
          const key = uid ? `bichogou_pet_${uid}` : 'bichogou_pet';
          await AsyncStorage.setItem(key, JSON.stringify(next));
        } catch (e) {
          console.warn('Fallo al persistir la mascota', e);
        }
      })();
      return next;
    });
  };

  return <PetContext.Provider value={{ pet, setPet }}>{children}</PetContext.Provider>;
};

export const usePet = () => {
  const ctx = useContext(PetContext);
  if (!ctx) throw new Error('usePet must be used within a PetProvider');
  return ctx;
};

export default PetContext;
