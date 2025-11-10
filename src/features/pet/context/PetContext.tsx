import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db, doc, getDoc, onAuthStateChanged, onSnapshot } from '../../../lib/firebase';

export type PetType = 'bear' | 'fox' | 'frog';

export type PetRecord = {
  name: string;
  type: PetType;
  createdAt?: string;
  
  level?: number;
  xp?: number;
  
  // Flattened stat fields (values are 0..100). Older records may still
  // contain the deprecated `stats` object (hambre/energia/diversion) — we
  // perform a migration on load to preserve those values.
  satiety?: number;
  happiness?: number;
  energy?: number;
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

  // Helper: normalize incoming pet objects so older 'stats' entries are
  // migrated to the new flat fields. This keeps existing users' data.
  const normalizePet = (raw: any): PetRecord => {
    if (!raw) return raw;
    const copy: any = { ...raw };
    // If the legacy shapes exist, map them to the new fields.
    if (copy.stats) {
      const s = copy.stats as any;
      if (typeof s.hambre === 'number' && typeof copy.satiety !== 'number') copy.satiety = s.hambre;
      if (typeof s.energia === 'number' && typeof copy.energy !== 'number') copy.energy = s.energia;
      if (typeof s.diversion === 'number' && typeof copy.happiness !== 'number') copy.happiness = s.diversion;
      // remove legacy key to avoid confusion later
      delete copy.stats;
    }
    return copy as PetRecord;
  };

  // When auth state changes, load the pet for that user (Firestore -> local cache).
  // Use a per-UID AsyncStorage key so different users don't overwrite each other's cached pet.
  useEffect(() => {
    // Keep a mutable ref to the user's realtime subscription so we can unsubscribe when needed
    let userSnapUnsub: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      // Unsubscribe previous user snapshot when auth changes
      if (userSnapUnsub) {
        try { userSnapUnsub(); } catch {};
        userSnapUnsub = null;
      }

      try {
        if (user) {
          const uid = user.uid;
          const localKey = `bichogou_pet_${uid}`;

          // Try local cache first (fast UI), then we will subscribe to Firestore for live updates
          try {
            const raw = await AsyncStorage.getItem(localKey);
            if (raw) {
              const parsed = JSON.parse(raw) as PetRecord;
              setPetState(normalizePet(parsed));
            }
          } catch (e) {
            console.warn('Failed to load local pet cache for user', uid, e);
          }

          // Fetch authoritative pet once and persist locally (fast path)
          try {
            const userDoc = await getDoc(doc(db, 'users', uid));
            if (userDoc.exists()) {
              const userData = userDoc.data() as any;
              const data = userData.pet as PetRecord | undefined;
              if (data) {
                const normalized = normalizePet(data);
                if (typeof userData.xp === 'number' && typeof normalized.xp !== 'number') {
                  normalized.xp = userData.xp;
                }
                setPetState(normalized);
                await AsyncStorage.setItem(localKey, JSON.stringify(normalized));
              } else if (typeof userData.xp === 'number') {
                // no pet object but xp exists; ensure UI reflects xp if we have a pet in state
                setPetState((prev) => prev ? ({ ...prev, xp: userData.xp }) : prev);
              }
            }
          } catch (e) {
            console.warn('Fallo al recuperar la mascota desde Firestore', e);
          }

          // Subscribe to user's document for realtime updates to pet/xp
          try {
            userSnapUnsub = onSnapshot(doc(db, 'users', uid), async (snap) => {
              if (!snap.exists()) return;
              const d: any = snap.data();
              const localKeyInner = `bichogou_pet_${uid}`;

              // If Firestore has a pet object, prefer it
              if (d.pet) {
                const petFromServer = normalizePet({ ...(d.pet as any) });
                if (typeof d.xp === 'number' && typeof petFromServer.xp !== 'number') {
                  petFromServer.xp = d.xp;
                }
                setPetState(petFromServer);
                try { await AsyncStorage.setItem(localKeyInner, JSON.stringify(petFromServer)); } catch {}
                return;
              }

              // If no pet object but xp changed, merge xp into existing pet state
              if (typeof d.xp === 'number') {
                setPetState((prev) => {
                  if (!prev) return prev;
                  const next = { ...prev, xp: d.xp } as PetRecord;
                  (async () => { try { await AsyncStorage.setItem(localKeyInner, JSON.stringify(next)); } catch {} })();
                  return next;
                });
              }
            });
          } catch (e) {
            console.warn('Failed to subscribe to user doc for pet updates', e);
            userSnapUnsub = null;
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

    return () => {
      try { unsubscribe(); } catch {};
      if (userSnapUnsub) {
        try { userSnapUnsub(); } catch {};
      }
    };
  }, []);

  // NOTE: Automatic client-side stat decay was intentionally removed.
  // Stat changes should be orchestrated server-side or via explicit user
  // actions so the app remains predictable and testable. If you need to
  // reintroduce client timers, re-add here and persist changes accordingly.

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
