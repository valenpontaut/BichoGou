import React from 'react';
import { View, Text, Image as NativeImage } from 'react-native';
import styles from './Pet.styles';

type Props = { level: number };

export const LevelBadge: React.FC<Props> = ({ level }) => {
  // Use a different badge image when level > 1 to make progression visible.
  const bgSource = level > 1
    ? require('../../../../assets/buttons/medal.png')
    : require('../../../../assets/level.png');

  return (
    <View style={styles.levelBadgeContainer}>
      <View style={styles.levelCircle}>
        <NativeImage source={bgSource} style={styles.levelBgImage} />
        <Text style={styles.levelText}>{level}</Text>
      </View>
    </View>
  );
};
export default LevelBadge;
