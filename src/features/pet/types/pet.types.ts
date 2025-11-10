export type PetMood = 'happy' | 'neutral' | 'excited' | 'sleepy';

export interface PetState {
  mood: PetMood;
  happiness: number; // 0-100
  energy: number; // 0-100
  satiety: number; // 0-100
}

export type PetAction = 'tap' | 'longPress' | 'idle';

