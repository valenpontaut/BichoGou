import React, { useEffect, useState, useRef } from 'react';
import { Image, View, StyleSheet, Dimensions, ImageSourcePropType, Animated, Easing } from 'react-native';
import { PetMood, PetAction } from '../types/pet.types';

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
  mood?: PetMood;
  happiness?: number;
  energy?: number;
  currentAction?: PetAction;
};

export const PetVisual: React.FC<PetVisualProps>  = ({ type, mood, happiness = 50, energy, currentAction }) => {
  const animation = animations[type];
  const [frameIndex, setFrameIndex] = useState(0);

  // Animated values
  const translateY = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const frameDuration = 1000 / animation.frameRate;
    const interval = setInterval(() => {
      setFrameIndex(prev => (prev + 1) % animation.frames.length);
    }, frameDuration);

    return () => clearInterval(interval);
  }, [type, animation]);

  // When happiness changes, give the pet a subtle lift proportional to happiness
  useEffect(() => {
    // map happiness (0..100) to lift (-10 .. -25 px), happier => more lift
    const lift = -Math.min(20, Math.max(0, (happiness - 40) / 3));
    Animated.timing(translateY, {
      toValue: lift,
      duration: 500,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [happiness, translateY]);


  // React to immediate interactions (tap / longPress)
  useEffect(() => {
    if (currentAction === 'tap') {
      // quick pop up + scale
      Animated.parallel([
        Animated.sequence([
          Animated.timing(translateY, { toValue: -18, duration: 100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(translateY, { toValue: 0, duration: 300, easing: Easing.bounce, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(scaleAnim, { toValue: 1.12, duration: 120, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
        ])
      ]).start();
    } else if (currentAction === 'longPress') {
      // squash then release
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 0.9, duration: 160, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    }
  }, [currentAction, translateY, scaleAnim]);

  // Choose an override frame when user interacts or pet is happy.
  // Use safe indices: prefer a dedicated "interaction" frame when available,
  // otherwise show the next frame in the animation sequence.
  let overrideFrameIndex: number | null = null;
  const lastIndex = animation.frames.length - 1;
  const interactionIndex = Math.min(3, lastIndex); // prefer index 3 if available
  if (currentAction === 'tap') {
    // show a different frame on tap: prefer interactionIndex, otherwise next frame
    overrideFrameIndex = interactionIndex ?? ((frameIndex + 1) % animation.frames.length);
  } else if (currentAction === 'longPress') {
    overrideFrameIndex = lastIndex;
  } else if (mood === 'happy' || happiness > 80) {
    overrideFrameIndex = interactionIndex;
  }

  const currentFrame = animation.frames[overrideFrameIndex ?? frameIndex];

  const AnimatedImage = Animated.createAnimatedComponent(Image);

  return (
    <View style={styles.container}>
      {currentFrame && (
        <AnimatedImage
          source={currentFrame}
          style={[styles.image, { transform: [{ translateY }, { scale: scaleAnim }] }]}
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
