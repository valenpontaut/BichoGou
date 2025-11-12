// Unified moods used across visuals and logic. Keep this in sync with `spriteData`.
export type PetMood = 'neutral' | 'happy' | 'sad' | 'mad' | 'excited' | 'bored' | 'full' |'hungry';

export interface PetState {
  happiness: number; // 0-100
  energy: number; // 0-100
  satiety: number; // 0-100
}

export const INITIAL_STATE: PetState = {
  happiness: 75,
  energy: 75,
  satiety: 75,
};

export type PetAction = 'tap' | 'longPress' | 'idle';

