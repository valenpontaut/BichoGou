import { useState, useCallback, useEffect, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { PetState, PetMood, PetAction } from '../types/pet.types';
import { auth, db, doc, updateDoc } from '../../../lib/firebase';

const INITIAL_STATE: PetState = {
  mood: 'neutral',
  happiness: 80,
  energy: 80,
  satiety: 80,
};

export const usePetState = (initialState?: PetState) => {
  const [petState, setPetState] = useState<PetState>(initialState ?? INITIAL_STATE);
  const [currentAction, setCurrentAction] = useState<PetAction>('idle');

  // Keep a ref to the latest state so persisters can access it without stale closures
  const stateRef = useRef<PetState>(initialState ?? INITIAL_STATE);
  useEffect(() => { stateRef.current = petState; }, [petState]);

  // If the provided initialState changes (for example when loading from Firestore), update local state
  useEffect(() => {
    if (!initialState) return;
    // Avoid updating state if values are the same to prevent update loops when callers
    // recreate an `initialState` object on every render.
    const same =
      stateRef.current.mood === initialState.mood &&
      stateRef.current.happiness === initialState.happiness &&
      stateRef.current.energy === initialState.energy;
    if (!same) {
      setPetState(initialState);
      stateRef.current = initialState;
    }
  }, [initialState]);

  const persistToFirestore = async (patch: Partial<PetState>) => {
    try {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const userRef = doc(db, 'users', uid);
      // map patch fields into pet.* fields
      const dbPatch: Record<string, any> = {};
      if (typeof patch.happiness === 'number') dbPatch['pet.happiness'] = Math.round(Math.max(0, Math.min(100, patch.happiness)));
      if (typeof patch.energy === 'number') dbPatch['pet.energy'] = patch.energy;
      if (typeof patch.mood === 'string') dbPatch['pet.mood'] = patch.mood;
      if (Object.keys(dbPatch).length === 0) return;
      dbPatch['pet.updatedAt'] = new Date().toISOString();
      await updateDoc(userRef, dbPatch);
    } catch (e) {
      // non-blocking: we don't want UI to fail if persistence fails
      // console.warn('persist pet state failed', e);
    }
  };

  // Debounced persistence: avoid hammering Firestore when state changes rapidly
  const persistTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const schedulePersist = (delay = 1000) => {
    if (persistTimer.current) clearTimeout(persistTimer.current);
    persistTimer.current = setTimeout(() => {
      void persistToFirestore(stateRef.current);
      persistTimer.current = null;
    }, delay);
  };

  // Interval used for continuous happiness increase while pressing
  const increaseInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const startIncreasingHappiness = useCallback((rate = 5, stepMs = 300) => {
    if (increaseInterval.current) return; // already increasing
    increaseInterval.current = setInterval(() => {
      setPetState(prev => {
        const next: PetState = {
          ...prev,
          mood: 'happy' as PetMood,
          happiness: Math.min(prev.happiness + rate, 100),
        };
        stateRef.current = next;
        // schedule a debounced persist
        schedulePersist(800);
        return next;
      });
    }, stepMs);
  }, []);

  const stopIncreasingHappiness = useCallback(() => {
    if (increaseInterval.current) {
      clearInterval(increaseInterval.current);
      increaseInterval.current = null;
      // persist final state immediately
      void persistToFirestore(stateRef.current);
    }
  }, []);

  const handleTap = useCallback(() => {
    // Vibración ligera al tocar
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setCurrentAction('tap');

    setPetState((prev) => {
      const next: PetState = {
        ...prev,
        mood: 'happy' as PetMood,
        happiness: Math.min(prev.happiness + 10, 100),
      };
      // schedule a debounced persist
      schedulePersist();
      return next;
    });

    // Reset action after animation
    setTimeout(() => setCurrentAction('idle'), 1000);
  }, []);

  const handleLongPress = useCallback(() => {
    // Vibración más intensa al mantener presionado
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    setCurrentAction('longPress');

    setPetState((prev) => {
      const next: PetState = {
        ...prev,
        mood: 'excited' as PetMood,
        happiness: Math.min(prev.happiness + 15, 100),
        energy: Math.max(prev.energy - 5, 0),
      };
      // schedule debounced persist
      schedulePersist();
      return next;
    });

    // Reset action after animation
    setTimeout(() => setCurrentAction('idle'), 2000);
  }, []);

  return {
    petState,
    currentAction,
    handleTap,
    handleLongPress,
    startIncreasingHappiness,
    stopIncreasingHappiness,
  };
};