import React from 'react';
import { View, Text, Image as NativeImage } from 'react-native';
import styles from './Pet.styles';

type Props = { level: number };

export const LevelBadge: React.FC<Props> = ({ level }) => {
  return (
    <View style={styles.levelBadgeContainer}>
      <View style={styles.levelCircle}>
        <NativeImage source={require('../../../../assets/level.png')} style={styles.levelBgImage} />
        <Text style={styles.levelText}>{level}</Text>
      </View>
    </View>
  );
};
export default LevelBadge;
