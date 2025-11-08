// src/features/pet/components/Pet.tsx
import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, PanResponder } from 'react-native';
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

  // Map the older stats object to label/value pairs for display (fallbacks)
  const needs = pet?.stats ?? {
    aburrimiento: (100 - petState.happiness) / 100,
    cansancio: (100 - petState.energy) / 100,
    hambre: 0,
    sed: 0,
  };

  // Pan/drag setup: allow the user to press+drag the pet around the screen
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const lockedRef = useRef(false);
  const shake = useRef(new Animated.Value(0)).current;
  const [, setLockedState] = useState(false);
  // track cumulative movement during a drag to detect excessive total displacement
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
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarSection}>
        <Animated.View style={{ transform: [{ translateX: shake }] }}>
          <Animated.View
            style={[{ transform: pan.getTranslateTransform() }]}
            {...panResponder.panHandlers}
          >
            {/* Sprite-only visual based on pet stats. No press/hold animations. */}
            <PetVisual
              type={petType as PetType}
              mood={petState.mood}
              happiness={petState.happiness}
            />
          </Animated.View>
        </Animated.View>

        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.level}>Nivel {displayLevel}</Text>
        <Text style={styles.xp}>{displayXp} XP</Text>

        <Card
          {...CardVariants.small}
          style={styles.happinessCard}
          onPress={() => {}}
          pressable={false}
        >
          {/* Felicidad como tarjeta separada (fuera de Necesidades) */}
          <Text style={styles.happinessLabel}>Felicidad</Text>
          <View style={styles.happinessRow}>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBarFill, { width: `${Math.round(petState.happiness)}%` }]} />
            </View>
            <Text style={styles.percent}>{Math.round(petState.happiness)}%</Text>
          </View>
        </Card>
      </View>

      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Necesidades</Text>
        {Object.entries(needs).map(([key, value]) => {
          // ensure value is a 0-1 number
          const v = typeof value === 'number' ? value : 0;
          const pct = Math.round(v);
          return (
            <View key={key} style={styles.statRow}>
              {/* Header: label and percent on the same line */}
              <View style={styles.statHeader}>
                <Text style={styles.statLabel}>{key[0].toUpperCase() + key.slice(1)}</Text>
                <Text style={styles.percentInline}>{pct}%</Text>
              </View>

              <View style={styles.progressBarBackground}>
                <View style={[styles.progressBarFill, { width: `${pct}%` }]} />
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
    </Animated.View>
  );
};

export default Pet;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  header: {
    fontSize: FONT_SIZE.Title1,
    fontFamily: FONT_FAMILY.highlightedText,
    marginBottom: SPACING.lg,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  name: {
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.highlightedText,
    marginTop: SPACING.md,
  },
  level: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  xp: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.primary,
  },
  statsSection: {
    marginTop: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.boldText,
    marginBottom: SPACING.md,
  },
  statRow: {
    marginBottom: SPACING.lg,
  },
  statHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statLabel: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    marginBottom: SPACING.sm,
  },
  progressBarBackground: {
    width: '100%',
    height: SPACING.sm,
    borderRadius: SPACING.sm,
    backgroundColor: COLORS.secondaryBackground,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: SPACING.xl,
  },
  percent: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  percentInline: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  happinessCard: {
    opacity: 0.95,
    width: '100%',
    padding: SPACING.md,
    marginTop: SPACING.md,
    alignItems: 'center',
  },
  happinessLabel: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.boldText,
    marginBottom: SPACING.sm,
  },
  happinessRow: {
    width: '81.5%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // ensure the ScrollView content can grow to fill the screen and leave room at the bottom
  scrollContent: {
    flexGrow: 1,
    paddingBottom: SPACING.xl * 2,
  },
});
