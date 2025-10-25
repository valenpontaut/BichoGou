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

  // Load persisted pet on mount
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('bichogou_pet');
        if (raw) {
          const parsed = JSON.parse(raw) as PetRecord;
          setPetState(parsed);
        }
      } catch (e) {
        console.warn('Failed to load persisted pet', e);
      }
    })();
  }, []);

  // If a user signs in, try to load their pet from Firestore and persist it locally
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) return;
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = (userDoc.data() as any).pet as PetRecord | undefined;
          if (data) {
            setPetState(data);
            await AsyncStorage.setItem('bichogou_pet', JSON.stringify(data));
          }
        }
      } catch (e) {
        console.warn('Fallo al recuperar la mascota', e);
      }
    });

    return () => unsubscribe();
  }, []);

  const setPet = async (p: Partial<PetRecord>) => {
    // merge with existing so callers can provide partial updates
    setPetState((prev) => {
      const next = { ...(prev ?? {}), ...p } as PetRecord;
      (async () => {
        try {
          await AsyncStorage.setItem('bichogou_pet', JSON.stringify(next));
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
