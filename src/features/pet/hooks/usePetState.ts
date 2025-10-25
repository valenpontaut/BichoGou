import { useState, useCallback, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { PetState, PetMood, PetAction } from '../types/pet.types';
import { auth, db, doc, updateDoc } from '../../../lib/firebase';

const INITIAL_STATE: PetState = {
  mood: 'neutral',
  happiness: 50,
  energy: 100,
};

export const usePetState = (initialState?: PetState) => {
  const [petState, setPetState] = useState<PetState>(initialState ?? INITIAL_STATE);
  const [currentAction, setCurrentAction] = useState<PetAction>('idle');

  // If the provided initialState changes (for example when loading from Firestore), update local state
  useEffect(() => {
    if (initialState) setPetState(initialState);
  }, [initialState]);

  const handleTap = useCallback(() => {
    // Vibración ligera al tocar
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    setCurrentAction('tap');
    const newHappiness = Math.min(petState.happiness + 5, 100);
    const newMood: PetMood = 'happy';
    setPetState((prev) => ({
      ...prev,
      mood: newMood,
      happiness: newHappiness,
    }));

    // Persist brief change to Firestore if user authenticated
    (async () => {
      try {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, {
          'pet.happiness': newHappiness,
          'pet.mood': newMood,
        });
      } catch (e) {
        // non-blocking
      }
    })();

    // Reset action after animation
    setTimeout(() => setCurrentAction('idle'), 1000);
  }, [petState]);

  const handleLongPress = useCallback(() => {
    // Vibración más intensa al mantener presionado
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    setCurrentAction('longPress');
    const newHappiness = Math.min(petState.happiness + 15, 100);
    const newEnergy = Math.max(petState.energy - 5, 0);
    const newMood: PetMood = 'excited';
    setPetState((prev) => ({
      ...prev,
      mood: newMood,
      happiness: newHappiness,
      energy: newEnergy,
    }));

    // Persist change to Firestore
    (async () => {
      try {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, {
          'pet.happiness': newHappiness,
          'pet.energy': newEnergy,
          'pet.mood': newMood,
        });
      } catch (e) {
        // non-blocking
      }
    })();
    // Reset action after animation
    setTimeout(() => setCurrentAction('idle'), 2000);
  }, []);

  return {
    petState,
    currentAction,
    handleTap,
    handleLongPress,
  };
};

