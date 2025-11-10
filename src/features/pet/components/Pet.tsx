// src/features/pet/components/Pet.tsx
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, PanResponder, TouchableOpacity, Image as NativeImage } from 'react-native';
import * as Haptics from 'expo-haptics';
import { PetVisual } from './PetVisual'; // minimal sprite-only visual
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../../styles/theme';
import { usePet } from '../context/PetContext';
import { usePetState } from '../hooks/usePetState';
import { Card, CardVariants } from '../../../shared/components/Card';

export type PetType = 'bear' | 'fox' | 'frog';

type PetProps = {
  type?: PetType; // puede venir o no
};


export const Pet = ({ type = 'bear' }) => {
  const { pet } = usePet();

  // Determine the visual type to show (prop fallback to context)
  const petType = pet?.type ?? (type as PetType);

  // Build an initial PetState from stored pet values (Firestore may store happiness/energy/mood)
  const initialState = React.useMemo(() => ({
    mood: (pet?.mood as any) ?? 'neutral',
    happiness: typeof pet?.happiness === 'number'
      ? pet!.happiness!
      : 0,
    energy: typeof pet?.energy === 'number'
      ? pet!.energy!
      : pet?.stats && typeof pet.stats.cansancio === 'number'
      ? Math.round((1 - pet.stats.cansancio) * 100)
      : 100,
  }), [pet?.mood, pet?.happiness, pet?.energy, pet?.stats]);

  const { petState } = usePetState(initialState);

  const displayName = pet?.name ?? 'BichoGou';
  const displayLevel = pet?.level ?? 1;
  const displayXp = pet?.xp ?? 0;

  // Build ordered stats array (left-to-right) and read values from pet
  const p: any = null;
  const stats = [
    { key: 'satiety', src: require('../../../../assets/stats/hunger.png'), value: typeof p?.satiety === 'number' ? p.satiety : 50 },
    { key: 'energy', src: require('../../../../assets/stats/energy.png'), value: typeof p?.energy === 'number' ? p.energy : 50 },
    { key: 'happiness', src: require('../../../../assets/stats/happiness.png'), value: typeof p?.happiness === 'number' ? p.happiness : 50 },
  ];

  // Pan/drag setup: allow the user to press+drag the pet around the screen
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const lockedRef = useRef(false);
  const shake = useRef(new Animated.Value(0)).current;
  const [, setLockedState] = useState(false);
  // track cumulative movement during a drag to detect excessive total displacementss
  const cumulativeRef = useRef({ dist: 0, lastX: 0, lastY: 0 });
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !lockedRef.current,
      onMoveShouldSetPanResponder: () => !lockedRef.current,
      onPanResponderGrant: () => {
        // stop any running animations
        if (lockedRef.current) return;
        pan.stopAnimation();
        // reset cumulative movement tracking for this drag session
        cumulativeRef.current = { dist: 0, lastX: 0, lastY: 0 };
      },
      onPanResponderMove: (evt, gestureState) => {
        if (lockedRef.current) return;
        // clamp movement so the pet can't move too far from its origin using a radius
        const MAX_RADIUS = 50; // maximum distance in px from origin
        const dx = gestureState.dx;
        const dy = gestureState.dy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        let nx = dx;
        let ny = dy;
        if (dist > MAX_RADIUS) {
          const scale = MAX_RADIUS / dist;
          nx = dx * scale;
          ny = dy * scale;
        }

        // detect excessive total displacement during this drag session
        const TOTAL_DIST = 1000; // px total allowed during a single drag session
        const last = cumulativeRef.current;
        const ddx = nx - last.lastX;
        const ddy = ny - last.lastY;
        const delta = Math.sqrt(ddx * ddx + ddy * ddy);
        last.dist += delta;
        last.lastX = nx;
        last.lastY = ny;

        if (last.dist > TOTAL_DIST) {
          // trigger lock: vibrate and prevent further dragging for 3s
          lockedRef.current = true;
          setLockedState(true);
          try {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          } catch (e) {
            // ignore haptics errors
          }
          // small screen shake animation to emphasize the lock
          Animated.sequence([
            Animated.timing(shake, { toValue: 8, duration: 40, useNativeDriver: true }),
            Animated.timing(shake, { toValue: -8, duration: 40, useNativeDriver: true }),
            Animated.timing(shake, { toValue: 6, duration: 30, useNativeDriver: true }),
            Animated.timing(shake, { toValue: -6, duration: 30, useNativeDriver: true }),
            Animated.timing(shake, { toValue: 3, duration: 20, useNativeDriver: true }),
            Animated.timing(shake, { toValue: 0, duration: 20, useNativeDriver: true }),
          ]).start();
          // animate back to origin
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
            friction: 8,
            tension: 40,
          }).start();
          // unlock after 3 seconds
          setTimeout(() => {
            lockedRef.current = false;
            setLockedState(false);
          }, 3000);
          return;
        }

        // directly set value so we can clamp radially
        pan.setValue({ x: nx, y: ny });
      },
      onPanResponderRelease: () => {
        // animate back to origin smoothly
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: false,
          friction: 8,
          tension: 80,
        }).start();
      },
    })
  ).current;

  return (
    <Animated.View style={{ flex: 1, transform: [{ translateX: shake }] }}>
      <View style={styles.container}>
        {/* Needs on the left, level badge on the right */}
        <View style={styles.topRowNeedsLevel}>
          <View style={styles.levelBadgeContainer}>
            <View style={styles.levelCircle}>
              <NativeImage
                source={require('../../../../assets/level.png')}
                style={styles.levelBgImage}
              />
              <Text style={styles.levelText}>{displayLevel}</Text>
            </View>
          </View>

          <View style={styles.topNeedsContainer}>
            {stats.map(stat => {
              const pct = Math.min(100, Math.max(0, Math.round(stat.value)));
              return (
                <View key={stat.key} style={styles.needColumn}>
                  <View style={styles.needSquare}>
                    {/* base image at full opacity */}
                    <NativeImage source={stat.src} style={styles.needBgImage} />
                    {/* overlay the unfilled top portion with a semi-transparent mask to create faded look */}
                    {pct < 100 && (
                      <View style={[styles.unfilledOverlay, { height: `${100 - pct}%` }]} />
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        <View style={styles.headerTop}>
          <Text style={styles.name}>{displayName}</Text>
        </View>
        <View style={styles.avatarSectionCentered}>
          <Animated.View style={{ transform: [{ translateX: shake }] }}>
            <Animated.View
              style={[{ transform: pan.getTranslateTransform() }]}
              {...panResponder.panHandlers}
            >
              <PetVisual
                type={petType as PetType}
                mood={petState.mood}
                happiness={petState.happiness}
              />
            </Animated.View>
          </Animated.View>
        </View>
        {/* Floating action buttons (bottom-left and bottom-right) */}
        <TouchableOpacity
          style={[styles.floatingButton, styles.floatingButtonLeft]}
          onPress={() => { /* left FAB action */ }}
          activeOpacity={0.75}
          accessibilityLabel="left-action"
        >
          <NativeImage
            source={require('../../../../assets/buttons/medal.png')}
            style={styles.floatingIcon}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.floatingButton, styles.floatingButtonRight]}
          onPress={() => { /* right FAB action */ }}
          activeOpacity={0.75}
          accessibilityLabel="right-action"
        >
          <NativeImage
            source={require('../../../../assets/buttons/bookmark.png')}
            style={styles.floatingIcon}
          />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default Pet;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  name: {
    fontSize: FONT_SIZE.Title1*1.25,
    fontFamily: FONT_FAMILY.highlightedText,
    marginTop: SPACING.md,
  },
  topNeedsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    width: '70%',
  },
  needColumn: {
    alignItems: 'center',
    width: 64,
    marginHorizontal: SPACING.sm,
  },
  needSquare: {
    width: 64,
    height: 64,
    backgroundColor: COLORS.secondaryBackground,
    borderRadius: 0,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  needFill: {
    width: '100%',
    backgroundColor: COLORS.primary,
    bottom: 0,
  },
  headerTop: {
    width: '100%',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  topRowNeedsLevel: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  levelBadgeContainer: {
    alignItems: 'center',
  },
  levelCircle: {
    width: 64,
    height: 64,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  levelText: {
    color: '#fff',
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.titles,
    // nudge down a few pixels so the number visually centers inside the level image
    transform: [{ translateY: 4 }],
  },
  levelBgImage: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 64,
    height: 64,
    resizeMode: 'cover',
  },
  avatarSectionCentered: {
    height: '60%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingButton: {
    position: 'absolute',
    bottom: SPACING.lg,
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  floatingButtonLeft: {
    left: SPACING.sm,
  },
  floatingButtonRight: {
    right: SPACING.sm,
  },
  floatingButtonText: {
    color: '#fff',
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.boldText,
  },
  floatingIcon: {
    width: 64,
    height: 64,
    resizeMode: 'contain',
  },
  needClip: {
    position: 'absolute',
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  // Make the background image absolutely positioned and the SAME size
  // for both clipped layers so they align perfectly (no double-image shift).
  needBgImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    width: 64,
    height: 64,
    resizeMode: 'cover',
  },
  unfilledOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  
});
