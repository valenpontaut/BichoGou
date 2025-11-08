import React from 'react';
import { View } from 'react-native';
import { PetVisual } from './PetVisual';

type PetSpriteProps = {
  type?: 'bear' | 'fox' | 'frog';
  mood?: string;
  happiness?: number;
  size?: number;
};

export const PetSprite: React.FC<PetSpriteProps> = ({ type = 'bear', mood, happiness = 50, size }) => {
  // This component is intentionally minimal: it only renders the sprite
  // based on pet stats (mood/happiness). No press/hold animations here.
  return (
    <View>
      <PetVisual type={type} mood={mood as any} happiness={happiness} size={size} />
    </View>
  );
};

export default PetSprite;
