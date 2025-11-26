// src/features/pet/components/Pet.tsx
import React, { useRef, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated, PanResponder, Pressable, Image } from 'react-native';
import * as Haptics from 'expo-haptics';
import { PetVisual } from './PetVisual'; // minimal sprite-only visual
import StatSquare from './StatSquare';
import StatEditorModal from './StatEditorModal';
import LevelBadge from './LevelBadge';
import FloatingButton from './FloatingButton';
import styles from './Pet.styles';
import { usePet } from '../context/PetContext';
import { usePetState } from '../hooks/usePetState';
import { PetState, INITIAL_STATE } from '../types/pet.types';
import XPBubble, { XPBubbleHandle } from './XpBubble';
import ChestModal from './ChestModal';
import AchievementsPanel from '../../achievements/AchievementPanel';
import { ShopModal } from '../../shop/ShopModal';
export type PetType = 'bear' | 'fox' | 'frog';

type PetProps = {
  type?: PetType; // puede venir o no
  onOpenAchievements?: () => void;
  onOpenSavedExperiences?: () => void;
};

// Respect RN dev flag so debug mode follows environment. DEBUG enables a local
// editable copy of the pet state without persisting to Firestore.
const DEBUG: boolean = typeof __DEV__ !== 'undefined' ? __DEV__ : false;

export const Pet = ({ type = 'bear', onOpenAchievements, onOpenSavedExperiences = () => { } }: PetProps) => {
  const { pet } = usePet();
  const xpBubbleRef = useRef<XPBubbleHandle | null>(null);
  const [chestOpen, setChestOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  // Determine the visual type to show (prop fallback to context)
  const petType = pet?.type ?? (type as PetType);

  // Build an initial PetState from stored pet values (Firestore may store
  // either flat fields or a `stats` object with spanish keys). Prefer the
  // decayed `pet.stats` shape when available (the context populates it).
  const initialState = React.useMemo((): PetState => {
    if (!pet) return INITIAL_STATE;
    // If the context provided a decayed `stats` object (hambre/energia/diversion)
    // use those values as canonical for the UI.
    const statsAny: any = (pet as any).stats;
    if (statsAny && (typeof statsAny.hambre === 'number' || typeof statsAny.energia === 'number' || typeof statsAny.diversion === 'number')) {
      return {
        happiness: typeof statsAny.diversion === 'number' ? statsAny.diversion : INITIAL_STATE.happiness,
        energy: typeof statsAny.energia === 'number' ? statsAny.energia : INITIAL_STATE.energy,
        satiety: typeof statsAny.hambre === 'number' ? statsAny.hambre : INITIAL_STATE.satiety,
      };
    }

    // Fall back to flat pet fields (satiety/energy/happiness)
    return {
      happiness: typeof pet.happiness === 'number' ? pet.happiness : INITIAL_STATE.happiness,
      energy: typeof (pet as any).energy === 'number' ? (pet as any).energy : INITIAL_STATE.energy,
      satiety: typeof (pet as any).satiety === 'number' ? (pet as any).satiety : INITIAL_STATE.satiety,
    };
  }, [pet]);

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
  const displayXp = typeof pet?.xp === 'number' ? pet.xp : 0;
  const XP_PER_LEVEL = 20; // ahora 20 XP por nivel para pruebas

  // Calcular nivel dinámicamente desde XP (no depender del campo level)
  const displayLevel = Math.floor(displayXp / XP_PER_LEVEL) + 1;

  const xpIntoLevel = displayXp % XP_PER_LEVEL;
  const xpToNext = XP_PER_LEVEL - xpIntoLevel;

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
        const MAX_RADIUS = 20; // maximum distance in px from origin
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
  ).current


  // Handlers para el cofre/modal
  const handleOpenChest = () => { setChestOpen(true); try { Haptics.selectionAsync(); } catch { } };
  const handleCloseChest = () => setChestOpen(false);

  const handleOpenAchievements = () => {
    handleCloseChest();
    if (typeof onOpenAchievements === 'function') {
      onOpenAchievements();
    } else {
      console.log('open achievements (placeholder)');
    }
  };

  const handleBookmark = () => {
    handleCloseChest();
    console.log('bookmark action (placeholder)'); // reemplazá por lo que quieras
  };

  return (
    <Animated.View style={{ flex: 1, transform: [{ translateX: shake }] }}>
      <View style={styles.container}>
        {/* Needs on the left, level badge on the right */}
        <View style={styles.topRowNeedsLevel}>
          <LevelBadge
            level={displayLevel}
            onPress={() => xpBubbleRef.current?.show()}
          />

          <XPBubble
            ref={xpBubbleRef}
            xpToNext={xpToNext}
            displayLevel={displayLevel}
            style={{ position: 'absolute', top: 72, left: -10 }} // ajustá top/left según tu badge
          />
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
        <TouchableOpacity
          style={styles.savedButton}
          onPress={() => onOpenSavedExperiences()}
          activeOpacity={0.75}
        >
          <Image
            source={require('../../../../assets/pixel-arts/littleButtons/save.png')}
            style={styles.savedButtonIcon}
          />
        </TouchableOpacity>

        {/* Pet info (name, xp, level) - positioned at bottom between buttons */}
        <View style={styles.petInfoBottom}>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.levelSubText}>XP: {displayXp}</Text>
        </View>
        <Pressable onPress={handleOpenChest} style={styles.chestButtonWrapper}>
          <Image source={require('../../../../assets/buttons/cofre-button.png')} style={styles.chestButtonImage} />
        </Pressable>
        <ChestModal
          visible={chestOpen}
          onClose={handleCloseChest}
          AchievementsComponent={AchievementsPanel}
          backgroundImage={undefined} // o require('.../chest-wood.png') si querés usar imagen
        />
        <Pressable onPress={() => setShopOpen(true)} style={styles.shopButtonWrapper}>
          <Image source={require('../../../../assets/buttons/shop.png')} style={styles.chestButtonImage} />
        </Pressable>
        <ShopModal 
          visible={shopOpen} 
          onClose={() => setShopOpen(false)} 
          userCoins={pet?.coins ?? 0}
          onPurchaseSuccess={() => {
            // The PetContext will automatically sync the new coins value from Firestore
            console.log('Purchase completed, coins will sync automatically');
          }}
        />
      </View>
    </Animated.View>
  );
};

export default Pet;


