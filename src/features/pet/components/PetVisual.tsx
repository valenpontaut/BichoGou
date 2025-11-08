import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { Image, View, StyleSheet, Dimensions, ImageSourcePropType, Animated, Easing } from 'react-native';
import { PetMood, PetAction } from '../types/pet.types';
import { spriteData, SpriteConfig } from '../types/pet-sprites';

const { width } = Dimensions.get('window');
const PET_SIZE = width * 0.6;

type SheetAnimation = {
  sheet: ImageSourcePropType;
  frames: number; 
  loop: boolean;
  frameRate: number;
};


type PetVisualProps = {
  type: 'bear' | 'fox'  | 'frog';
  mood?: PetMood;
  happiness?: number;
  energy?: number;
  currentAction?: PetAction;
  interactive?: boolean;
};

const PetVisualComponent: React.FC<PetVisualProps>  = ({ type, mood, happiness = 50, energy, currentAction, interactive = true }) => {
  const getSpriteConfig = (t: 'bear' | 'fox' | 'frog', state: string = 'idle'): SpriteConfig => {
    // Prefer exact type+state
    if (spriteData[t] && (spriteData[t] as any)[state]) return (spriteData[t] as any)[state] as SpriteConfig;
    if (spriteData[t] && (spriteData[t] as any).idle) return (spriteData[t] as any).idle as SpriteConfig;
    return spriteData.bear.idle as SpriteConfig;
  };

  const animation = useMemo<SheetAnimation>(() => {
    const cfg = getSpriteConfig(type, 'idle');
    const sheetSource = cfg.sheet as ImageSourcePropType;
    return {
      sheet: sheetSource,
      frames: cfg.frames ?? 6,
      loop: cfg.loop ?? true,
      frameRate: cfg.frameRate ?? 6,
    };
  }, [type]);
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
      setFrameIndex(prev => (prev + 1) % animation.frames);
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
  const lastIndex = animation.frames - 1;
  const interactionIndex = Math.min(3, lastIndex); // prefer index 3 if available
    
    if (currentAction === 'tap') {
      // show a different frame on tap: prefer interactionIndex, otherwise next frame
  return interactionIndex ?? ((frameIndex + 1) % animation.frames);
    } else if (currentAction === 'longPress') {
      return lastIndex;
    }
    
    // No active interaction: use the animated frameIndex for continuous animation
    // This allows the pet to cycle through frames (e.g., frog eating animation)
    return frameIndex;
  }, [animation, interactive, currentAction, frameIndex]);

  // Compute displayed frame dimensions.
  // We scale the sheet to fit PET_SIZE height and compute frame width accordingly.
  const resolved = Image.resolveAssetSource(animation.sheet);
  const sheetNaturalWidth = resolved?.width ?? 1;
  const sheetNaturalHeight = resolved?.height ?? 1;
  const scale = PET_SIZE / sheetNaturalHeight;
  const displayedSheetWidth = sheetNaturalWidth * scale;
  const displayedFrameWidth = displayedSheetWidth / animation.frames;

  // Memoize the transform style to prevent recreation on each render
  const animatedStyle = useMemo(() => ({
    transform: [{ translateY }, { scale: scaleAnim }]
  }), [translateY, scaleAnim]);

  return (
    <View style={styles.container}>
      <Animated.View style={animatedStyle}>
        <View style={{ width: PET_SIZE, height: PET_SIZE, overflow: 'hidden' }}>
          <Animated.Image
            source={animation.sheet}
            style={{
              width: displayedSheetWidth,
              height: PET_SIZE,
              // Round the translateX to integer pixels to avoid sub-pixel shifts which
              // make the loop jump visually noticeable when the sheet resets to 0.
              transform: [{ translateX: -(currentFrameIndex * displayedFrameWidth) }],
            }}
            resizeMode="contain"
          />
        </View>
      </Animated.View>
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
