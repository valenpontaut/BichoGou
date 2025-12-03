import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db, doc, getDoc, onAuthStateChanged, onSnapshot, updateDoc, arrayUnion } from '../../../lib/firebase';
import { applyDecayToStats } from '../petEffects';

export type PetType = 'bear' | 'fox' | 'frog';

export type PetRecord = {
  name: string;
  type: PetType;
  createdAt?: string;
  
  level?: number;
  xp?: number;
  coins?: number;
  equippedFrame?: number;
  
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
    // Refs to hold the last server pet raw object and interval id so we can
    // recompute decay over time for the UI without persisting.
    let serverPetRawRef: { current: any | null } = { current: null };
    let decayIntervalRef: { current: ReturnType<typeof setInterval> | null } = { current: null };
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
              // Ensure every user has the default frame (id 0) unlocked and equipped if none is set.
              try {
                const ownedItems: number[] = Array.isArray(userData.ownedShopItems) ? userData.ownedShopItems : [];
                const needsUnlockDefault = !ownedItems.includes(0);
                const needsEquipDefault = typeof userData.equippedFrame !== 'number';
                if (needsUnlockDefault || needsEquipDefault) {
                  const updates: any = {};
                  if (needsUnlockDefault) updates.ownedShopItems = arrayUnion(0);
                  if (needsEquipDefault) updates.equippedFrame = 0;
                  await updateDoc(doc(db, 'users', uid), updates);
                }
              } catch (e) {
                // non-fatal: if update fails, continue; user will be corrected on next sign-in or action
                console.warn('Failed to ensure default frame for user', uid, e);
              }
              const data = userData.pet as PetRecord | undefined;
              if (data) {
                const normalized = normalizePet(data);
                if (typeof userData.xp === 'number' && typeof normalized.xp !== 'number') {
                  normalized.xp = userData.xp;
                }
                if (typeof userData.coins === 'number' && typeof normalized.coins !== 'number') {
                  normalized.coins = userData.coins;
                }
                if (typeof userData.equippedFrame === 'number' && typeof normalized.equippedFrame !== 'number') {
                  normalized.equippedFrame = userData.equippedFrame;
                }
                setPetState(normalized);
                await AsyncStorage.setItem(localKey, JSON.stringify(normalized));
              } else {
                // no pet object but xp/coins exist; ensure UI reflects them if we have a pet in state
                setPetState((prev) => {
                  if (!prev) return prev;
                  const updated = { ...prev };
                  if (typeof userData.xp === 'number') updated.xp = userData.xp;
                  if (typeof userData.coins === 'number') updated.coins = userData.coins;
                  return updated;
                });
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
              // Ensure default frame unlocked/equipped on snapshot as well (covers older users)
              try {
                const ownedItems: number[] = Array.isArray(d.ownedShopItems) ? d.ownedShopItems : [];
                const needsUnlockDefault = !ownedItems.includes(0);
                const needsEquipDefault = typeof d.equippedFrame !== 'number';
                if (needsUnlockDefault || needsEquipDefault) {
                  const updates: any = {};
                  if (needsUnlockDefault) updates.ownedShopItems = arrayUnion(0);
                  if (needsEquipDefault) updates.equippedFrame = 0;
                  // Fire-and-forget; snapshot will reflect the change shortly
                  updateDoc(doc(db, 'users', uid), updates).catch(() => {});
                }
              } catch (e) {
                // non fatal
              }
              const localKeyInner = `bichogou_pet_${uid}`;
              // If Firestore has a pet object, prefer it. But apply client-side decay for display
              if (d.pet) {
                // Normalize shapes (migrate old stats -> flat) but keep original server updatedAt for decay calculations
                const rawPet = { ...(d.pet as any) };
                const normalized = normalizePet(rawPet);

                // Derive canonical stats object from either `stats` or flat fields
                const sourceStats = (rawPet && (rawPet as any).stats)
                  ? (rawPet as any).stats
                  : {
                      hambre: typeof (rawPet as any).satiety === 'number' ? (rawPet as any).satiety : undefined,
                      energia: typeof (rawPet as any).energy === 'number' ? (rawPet as any).energy : undefined,
                      diversion: typeof (rawPet as any).happiness === 'number' ? (rawPet as any).happiness : undefined,
                    };

                const serverUpdatedAt = rawPet.updatedAt as string | undefined;
                // Compute decayed stats for 'now' to show progressive decay in UI. This does not persist.
                const decayed = applyDecayToStats(sourceStats, serverUpdatedAt, new Date().toISOString());

                const petForUI: any = { ...normalized };
                petForUI.stats = decayed;
                // store raw server pet for periodic decay recalculation
                serverPetRawRef.current = rawPet;

                // start periodic updater (once) to refresh decay every minute
                if (!decayIntervalRef.current) {
                  decayIntervalRef.current = setInterval(() => {
                    try {
                      const srv = serverPetRawRef.current;
                      if (!srv) return;
                      const sourceStatsInner = (srv && srv.stats) ? srv.stats : {
                        hambre: typeof srv.satiety === 'number' ? srv.satiety : undefined,
                        energia: typeof srv.energy === 'number' ? srv.energy : undefined,
                        diversion: typeof srv.happiness === 'number' ? srv.happiness : undefined,
                      };
                      const decayedInner = applyDecayToStats(sourceStatsInner, srv.updatedAt, new Date().toISOString());
                      setPetState((prev) => {
                        if (!prev) return prev;
                        const next = { ...prev, stats: decayedInner } as PetRecord;
                        (async () => { try { await AsyncStorage.setItem(localKeyInner, JSON.stringify(next)); } catch {} })();
                        return next;
                      });
                    } catch (e) {
                      // non-fatal
                    }
                  }, 60 * 1000);
                }
                if (typeof d.xp === 'number') petForUI.xp = d.xp;
                if (typeof d.coins === 'number') petForUI.coins = d.coins;
                if (typeof d.equippedFrame === 'number') petForUI.equippedFrame = d.equippedFrame;

                setPetState(petForUI);
                try { await AsyncStorage.setItem(localKeyInner, JSON.stringify(petForUI)); } catch {}
                return;
              }

              // If no pet object but xp/coins changed, merge into existing pet state
              if (typeof d.xp === 'number' || typeof d.coins === 'number' || typeof d.equippedFrame === 'number') {
                setPetState((prev) => {
                  if (!prev) return prev;
                  const next = { ...prev } as PetRecord;
                  if (typeof d.xp === 'number') next.xp = d.xp;
                  if (typeof d.coins === 'number') next.coins = d.coins;
                  if (typeof d.equippedFrame === 'number') next.equippedFrame = d.equippedFrame;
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
      try {
        // clear periodic decay updater if present
        // decayIntervalRef is closed over from the outer scope; clear if it exists
        // @ts-ignore
        if (typeof decayIntervalRef !== 'undefined' && decayIntervalRef.current) {
          // @ts-ignore
          clearInterval(decayIntervalRef.current);
          // @ts-ignore
          decayIntervalRef.current = null;
        }
      } catch {}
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
