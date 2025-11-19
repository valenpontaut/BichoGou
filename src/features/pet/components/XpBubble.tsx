// src/features/pet/components/XPBubble.tsx
import React, { forwardRef, useImperativeHandle, useRef, useEffect } from 'react';
import { Animated, Text, StyleSheet, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import styles from './Pet.styles';
import { FONT_FAMILY } from '../../../styles/theme';
export type XPBubbleHandle = {
  show: (opts?: { durationMs?: number }) => void;
};

type Props = {
  xpToNext: number;
  style?: ViewStyle;
  displayLevel: number;
  defaultDuration?: number;
};

const XPBubble = forwardRef<XPBubbleHandle, Props>(({
  xpToNext,
  displayLevel,
  style,
  defaultDuration = 2500,
}, ref) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(6)).current;
  const scale = useRef(new Animated.Value(0.96)).current;
  const timerRef = useRef<number | null>(null);

  useImperativeHandle(ref, () => ({
    show: (opts?: { durationMs?: number }) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      try { Haptics.selectionAsync(); } catch { /* noop */ }

      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 220, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 8, useNativeDriver: true }),
      ]).start();

      const dur = opts?.durationMs ?? defaultDuration;
      timerRef.current = setTimeout(() => {
        Animated.parallel([
          Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: 6, duration: 200, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 0.96, duration: 200, useNativeDriver: true }),
        ]).start(() => {
          timerRef.current = null;
        });
      }, dur) as unknown as number;
    }
  }), [opacity, translateY, scale, defaultDuration]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.containerBubble,
        style,
        { opacity, transform: [{ translateY }, { scale }] }
      ]}
    >
      <Text style={styles.textBubble}>{xpToNext} XP para nivel {displayLevel + 1}</Text>
    </Animated.View>
  );
});

export default XPBubble;
