import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db, doc, getDoc, onAuthStateChanged, onSnapshot, updateDoc, setDoc } from '../../../lib/firebase';

export type PetType = 'bear' | 'fox' | 'frog';

export type PetRecord = {
  name: string;
  type: PetType;
  level?: number;
  xp?: number;
  // Simplified stats shape: values are 0..100
  stats?: {
    hambre?: number;
    energia?: number;
    diversion?: number;
  };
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
  const decayTimersRef = useRef<Array<number>>([]);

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
              setPetState(parsed);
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
                if (typeof userData.xp === 'number' && typeof data.xp !== 'number') {
                  data.xp = userData.xp;
                }
                setPetState(data);
                await AsyncStorage.setItem(localKey, JSON.stringify(data));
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
                const petFromServer = { ...(d.pet as PetRecord) } as PetRecord;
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

  // Decay logic: for each stat, schedule a periodic decrement every 10s with
  // a small randomized delta and a small randomized initial offset so they
  // don't all step at the same time nor by the same amount.
  useEffect(() => {
    // clear previous timers
  decayTimersRef.current.forEach((id: number) => clearInterval(id));
    decayTimersRef.current = [];

    const uid = auth.currentUser?.uid;
    if (!uid || !pet) return;

    const userRef = doc(db, 'users', uid);

    // ensure stats exist and are normalized to 0..100 (new simplified shape)
    const baseStats = {
      hambre: typeof pet.stats?.hambre === 'number' ? pet.stats.hambre : 100,
      energia: typeof pet.stats?.energia === 'number' ? pet.stats.energia : 100,
      diversion: typeof pet.stats?.diversion === 'number' ? pet.stats.diversion : 100,
    };

    // helper to schedule a repeating decrement for a stat
    const scheduleStat = (key: keyof typeof baseStats, minDelta: number, maxDelta: number, initialOffsetMs: number) => {
      // initial timeout to stagger
      const timeoutId = setTimeout(() => {
        const intervalId = setInterval(() => {
          try {
            // update local cache via functional state update so we always base on latest
            setPetState((prev) => {
              const prevStats = (prev && prev.stats) ? prev.stats : baseStats;
              const prevVal = typeof prevStats[key] === 'number' ? prevStats[key] : baseStats[key];
              const delta = Math.floor(Math.random() * (maxDelta - minDelta + 1)) + minDelta; // inclusive
              const next = Math.max(0, Math.min(100, prevVal - delta));
              const nextStats = { ...prevStats, [key]: next };
              const nextPet = { ...(prev ?? {}), stats: nextStats } as PetRecord;

              // persist local per-uid cache and to Firestore asynchronously
              (async () => {
                try {
                  const storageKey = uid ? `bichogou_pet_${uid}` : 'bichogou_pet';
                  await AsyncStorage.setItem(storageKey, JSON.stringify(nextPet));
                } catch (e) {
                  console.warn('Fallo al persistir la mascota (decay)', e);
                }

                try {
                  // prefer setDoc with merge to avoid failures when the user document doesn't exist yet
                  await setDoc(userRef, { pet: { stats: { [key]: next }, updatedAt: new Date().toISOString() } }, { merge: true });
                } catch (e) {
                  console.warn('Error al decrementar stat (persist)', key, e);
                }
              })();

              return nextPet;
            });
          } catch (e) {
            console.warn('Error al decrementar stat (outer)', key, e);
          }
        }, 10000);
        decayTimersRef.current.push(intervalId as unknown as number);
      }, initialOffsetMs);
      // store the timeout id too so we can clear if needed
      decayTimersRef.current.push(timeoutId as unknown as number);
    };

    // schedule each stat with different delta ranges and small random offsets
  // Schedule decay for simplified stats: hambre, energia, diversion
  scheduleStat('hambre', 1, 4, Math.floor(Math.random() * 7000));
  scheduleStat('energia', 1, 3, Math.floor(Math.random() * 7000));
  scheduleStat('diversion', 1, 5, Math.floor(Math.random() * 7000));

    return () => {
      decayTimersRef.current.forEach((id: number) => {
        try { clearInterval(id); } catch {};
      });
      decayTimersRef.current = [];
    };
  }, [pet, auth.currentUser]);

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
