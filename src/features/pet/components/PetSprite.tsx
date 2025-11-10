import React from 'react';
import { View } from 'react-native';
import { PetVisual } from './PetVisual';
import { INITIAL_STATE, PetState } from '../types';

type PetSpriteProps = {
  type?: 'bear' | 'fox' | 'frog';
  state?: PetState;
};

export const PetSprite: React.FC<PetSpriteProps> = ({ type = 'bear', state = INITIAL_STATE }) => {
  // This component is intentionally minimal: it only renders the sprite
  // based on pet stats (mood/happiness). No press/hold animations here.
  return (
    <View>
      <PetVisual type={type} state={state} />
    </View>
  );
};

export default PetSprite;
