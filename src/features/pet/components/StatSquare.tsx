import React from 'react';
import { View, Text, TouchableOpacity, Image as NativeImage } from 'react-native';
import styles from './Pet.styles';
import { THEME_COLORS } from '../../../styles/theme';
import { useTheme } from '../hooks/useTheme';


type Props = {
  statKey: string;
  src: any;
  value: number;
  debug?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
};

export const StatSquare: React.FC<Props> = ({ statKey, src, value, debug = false, onPress, onLongPress }) => {
  const pct = Math.min(100, Math.max(0, Math.round(value ?? 0)));

  if (debug && onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        onLongPress={onLongPress}
        style={[styles.needSquare, {
            backgroundColor: THEME_COLORS[useTheme()].colorBackground,}]}
      >
        <NativeImage source={src} style={styles.needBgImage} />
        {pct < 100 && <View style={[styles.unfilledOverlay, { height: `${100 - pct}%` }]} />}
        <View style={styles.debugTextWrap}>
          <Text style={styles.debugText}>{pct}%</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.needSquare, {
            backgroundColor: THEME_COLORS[useTheme()].colorBackground,}]}>
      <NativeImage source={src} style={styles.needBgImage} />
      {pct < 100 && <View style={[styles.unfilledOverlay, { height: `${100 - pct}%` }]} />}
    </View>
  );
};

export default StatSquare;
