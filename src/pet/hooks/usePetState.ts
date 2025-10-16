import { useState, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { PetState, PetMood, PetAction } from '../types/pet.types';

const INITIAL_STATE: PetState = {
  mood: 'neutral',
  happiness: 50,
  energy: 100,
};

export const usePetState = () => {
  const [petState, setPetState] = useState<PetState>(INITIAL_STATE);
  const [currentAction, setCurrentAction] = useState<PetAction>('idle');

  const handleTap = useCallback(() => {
    // Vibración ligera al tocar
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    setCurrentAction('tap');
    setPetState((prev) => ({
      ...prev,
      mood: 'happy',
      happiness: Math.min(prev.happiness + 5, 100),
    }));

    // Reset action after animation
    setTimeout(() => setCurrentAction('idle'), 1000);
  }, []);

  const handleLongPress = useCallback(() => {
    // Vibración más intensa al mantener presionado
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    setCurrentAction('longPress');
    setPetState((prev) => ({
      ...prev,
      mood: 'excited',
      happiness: Math.min(prev.happiness + 15, 100),
      energy: Math.max(prev.energy - 5, 0),
    }));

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

