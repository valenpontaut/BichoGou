import React from 'react';
import { Pressable, View, Text, Image as NativeImage } from 'react-native';
import styles from './Pet.styles';

type Props = { 
  level: number;
  onPress?: () => void;
};

export const LevelBadge: React.FC<Props> = ({ level, onPress }) => {
  // Usa una imagen diferente para niveles mayores a 1
  const bgSource = level > 1
    ? require('../../../../assets/buttons/medal.png')
    : require('../../../../assets/level.png');

  return (
    <Pressable onPress={onPress} style={styles.levelBadgeContainer}>
      <View style={styles.levelCircle}>
        <NativeImage source={bgSource} style={styles.levelBgImage} />
        <Text style={styles.levelText}>{level}</Text>
      </View>
    </Pressable>
  );
};

export default LevelBadge;
