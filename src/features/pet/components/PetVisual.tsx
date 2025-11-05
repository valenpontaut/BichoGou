import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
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

// Using Animated.View with Image for smoother frame transitions

type PetVisualProps = {
  type: 'bear' | 'fox'  | 'frog';
  mood?: PetMood;
  happiness?: number;
  energy?: number;
  currentAction?: PetAction;
  interactive?: boolean;
};

const PetVisualComponent: React.FC<PetVisualProps>  = ({ type, mood, happiness = 50, energy, currentAction, interactive = true }) => {
  // Memoize animation to prevent recreation on each render
  const animation = useMemo(() => animations[type], [type]);
  const [frameIndex, setFrameIndex] = useState(0);

  // Animated values
  const translateY = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Animation helper: creates an inflate effect (scale up then back down)
  const inflate = useCallback(() => {
    return Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.12, duration: 120, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
    ]);
  }, [scaleAnim]);

  // Animation helper: creates a bounce up effect (jumps up then bounces back down)
  const bounceUp = useCallback(() => {
    return Animated.sequence([
      Animated.timing(translateY, { toValue: -18, duration: 100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 300, easing: Easing.bounce, useNativeDriver: true }),
    ]);
  }, [translateY]);

  // Animation helper: creates a squash effect (compresses down then springs back)
  const squash = useCallback(() => {
    return Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.9, duration: 160, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]);
  }, [scaleAnim]);

  useEffect(() => {
    // Skip animation if not interactive
    if (!interactive) return;
    
    const frameDuration = 1000 / animation.frameRate;
    const interval = setInterval(() => {
      setFrameIndex(prev => (prev + 1) % animation.frames.length);
    }, frameDuration);

    return () => clearInterval(interval);
  }, [type, animation, interactive]);

  // When happiness changes, give the pet a subtle lift proportional to happiness
  useEffect(() => {
    // Skip animation if not interactive
    if (!interactive) return;
    
    // map happiness (0..100) to lift (-10 .. -25 px), happier => more lift
    const lift = -Math.min(20, Math.max(0, (happiness - 40) / 3));
    Animated.timing(translateY, {
      toValue: lift,
      duration: 500,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [happiness, translateY, interactive]);


  // React to immediate interactions (tap / longPress)
  useEffect(() => {
    // Skip animation if not interactive
    if (!interactive) return;
    
    if (currentAction === 'tap') {
      // quick pop up + scale
      Animated.parallel([
        bounceUp(),
        inflate()
      ]).start();
    } else if (currentAction === 'longPress') {
      // squash then release
      squash().start();
    }
  }, [currentAction, interactive, bounceUp, inflate, squash]);

  // Memoize current frame index calculation to prevent unnecessary recalculations
  const currentFrameIndex = useMemo(() => {
    // Skip frame overrides if not interactive - always show first frame
    if (!interactive) {
      return 0;
    }

    // Only override frame during active interactions (tap/longPress)
    // During idle, use the animated frameIndex to show the looping animation
    const lastIndex = animation.frames.length - 1;
    const interactionIndex = Math.min(3, lastIndex); // prefer index 3 if available
    
    if (currentAction === 'tap') {
      // show a different frame on tap: prefer interactionIndex, otherwise next frame
      return interactionIndex ?? ((frameIndex + 1) % animation.frames.length);
    } else if (currentAction === 'longPress') {
      return lastIndex;
    }
    
    // No active interaction: use the animated frameIndex for continuous animation
    // This allows the pet to cycle through frames (e.g., frog eating animation)
    return frameIndex;
  }, [animation, interactive, currentAction, frameIndex]);

  const currentFrame = animation.frames[currentFrameIndex];

  // Memoize the transform style to prevent recreation on each render
  const animatedStyle = useMemo(() => ({
    transform: [{ translateY }, { scale: scaleAnim }]
  }), [translateY, scaleAnim]);

  return (
    <View style={styles.container}>
      {currentFrame && (
        <Animated.View style={animatedStyle}>
          <Image
            source={currentFrame}
            style={styles.image}
            resizeMode="contain"
          />
        </Animated.View>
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

// Memoize component to prevent unnecessary re-renders
export const PetVisual = React.memo(PetVisualComponent);
