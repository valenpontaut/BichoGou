import React, { useEffect, useState } from 'react';
import { Image, View, StyleSheet, Dimensions, ImageSourcePropType } from 'react-native';

const { width } = Dimensions.get('window');
const PET_SIZE = width * 0.6;

type Animation = {
  frames: ImageSourcePropType[];
  loop: boolean;
  frameRate: number;
};

const animations: Record<'bear' | 'fox' | 'frog', Animation> = {
  bear: {
    frames: [
      require('../../../../assets/osito/default_1.png'),
      require('../../../../assets/osito/default_right.png'),
      require('../../../../assets/osito/default_left.png'),
      require('../../../../assets/osito/default_hi.png'),
      require('../../../../assets/osito/default_hi_talk.png'),
    ],
    loop: true,
    frameRate: 6,
  },
  fox: {
    frames: [
      require('../../../../assets/zorrito/default_1.png'),
      require('../../../../assets/zorrito/default_right_dance.png'),
      require('../../../../assets/zorrito/default_left_dance.png'),
      require('../../../../assets/zorrito/default_center_dance.png'),
    ],
    loop: true,
    frameRate: 6,
  },
    frog: {
    frames: [
      require('../../../../assets/sapito/default_1.png'),
      require('../../../../assets/sapito/default_1_eat.png'),
      require('../../../../assets/sapito/default_2_eat.png'),
      require('../../../../assets/sapito/default_3_eat.png'),
    ],
    loop: true,
    frameRate: 6,
  },

};

type PetVisualProps = {
  type: 'bear' | 'fox'  | 'frog';
};

export const PetVisual: React.FC<PetVisualProps>  = ({ type }) => {
  const animation = animations[type];
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    const frameDuration = 1000 / animation.frameRate;
    const interval = setInterval(() => {
      setFrameIndex(prev => (prev + 1) % animation.frames.length);
    }, frameDuration);

    return () => clearInterval(interval);
  }, [type,animation]);

  const currentFrame = animation.frames[frameIndex];

  return (
    <View style={styles.container}>
      {currentFrame && (
        <Image
          source={currentFrame}
          style={styles.image}
          resizeMode="contain"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: PET_SIZE,
    height: PET_SIZE,
  },
});
