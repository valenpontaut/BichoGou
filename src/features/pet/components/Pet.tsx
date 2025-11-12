// src/features/pet/components/Pet.tsx
import React, { useRef, useState, useEffect } from 'react';
import { View, Text, Animated, PanResponder, TouchableOpacity, Image as NativeImage } from 'react-native';
import * as Haptics from 'expo-haptics';
import { PetVisual } from './PetVisual'; // minimal sprite-only visual
import StatSquare from './StatSquare';
import StatEditorModal from './StatEditorModal';
import LevelBadge from './LevelBadge';
import FloatingButton from './FloatingButton';
import styles from './Pet.styles';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../../styles/theme';
import { usePet } from '../context/PetContext';
import { usePetState } from '../hooks/usePetState';
import { Card, CardVariants } from '../../../shared/components/Card';

export type PetType = 'bear' | 'fox' | 'frog';

type PetProps = {
  type?: PetType; // puede venir o no
};

const DEBUG: boolean = true;

export const Pet = ({ type = 'bear' }) => {
  const { pet } = usePet();

  // Determine the visual type to show (prop fallback to context)
  const petType = pet?.type ?? (type as PetType);

  // Build an initial PetState from stored pet values (Firestore may store happiness/energy/mood)
  const initialState = React.useMemo(() => ({
    happiness: 75,
    energy: 75,
    satiety: 75,
  }), [pet?.happiness, pet?.energy, pet?.satiety]);

  const { petState } = usePetState(initialState);

  // DEBUG mode: allow a local editable copy of the pet state so tapping the
  // stat squares will change values without touching production state.
  const [debugState, setDebugState] = useState(initialState);
  useEffect(() => {
    if (DEBUG) setDebugState(initialState);
  }, [initialState]);

  // Modal state for selecting a precise stat value
  const [modalVisible, setModalVisible] = useState(false);
  const [modalStatKey, setModalStatKey] = useState<string | null>(null);
  const [modalValue, setModalValue] = useState<number>(0);

  const displayName = pet?.name ?? 'BichoGou';
  const displayLevel = pet?.level ?? 1;

  const stats = [
    { key: 'satiety', src: require('../../../../assets/stats/hunger.png'), value: typeof petState.satiety === 'number' ? petState.satiety : 50 },
    { key: 'energy', src: require('../../../../assets/stats/energy.png'), value: typeof petState.energy === 'number' ? petState.energy : 50 },
    { key: 'happiness', src: require('../../../../assets/stats/happiness.png'), value: typeof petState.happiness === 'number' ? petState.happiness : 50 },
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
          <LevelBadge level={displayLevel} />

          <View style={styles.topNeedsContainer}>
            {stats.map(stat => {
              const currentValue = DEBUG ? (debugState as any)[stat.key] : stat.value;
              const openModalFor = (key: string, startValue: number) => {
                setModalStatKey(key);
                setModalValue(startValue);
                setModalVisible(true);
              };

              return (
                <View key={stat.key} style={styles.needColumn}>
                  <StatSquare
                    statKey={stat.key}
                    src={stat.src}
                    value={currentValue}
                    debug={DEBUG}
                    onPress={() => openModalFor(stat.key, Math.round(currentValue))}
                    onLongPress={() => {
                      if (!DEBUG) return;
                      setDebugState(prev => ({ ...(prev as any), [stat.key]: Math.max(0, Math.min(100, (prev as any)[stat.key] - 10)) }));
                    }}
                  />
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
                state={DEBUG ? debugState : petState}
              />
            </Animated.View>
          </Animated.View>
        </View>
        <StatEditorModal
          visible={modalVisible}
          statKey={modalStatKey}
          value={modalValue}
          onChange={v => setModalValue(v)}
          onClose={() => setModalVisible(false)}
          onSet={() => {
            if (DEBUG && modalStatKey) {
              setDebugState(prev => ({ ...(prev as any), [modalStatKey]: Math.max(0, Math.min(100, modalValue)) }));
            }
            setModalVisible(false);
          }}
        />
        {/* Floating action buttons (bottom-left and bottom-right) */}
        <FloatingButton side="left" source={require('../../../../assets/buttons/medal.png')} onPress={() => { /* left FAB action */ }} />
        <FloatingButton side="right" source={require('../../../../assets/buttons/bookmark.png')} onPress={() => { /* right FAB action */ }} />
      </View>
    </Animated.View>
  );
};

export default Pet;

 
