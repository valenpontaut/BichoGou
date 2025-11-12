import React from 'react';
import { TouchableOpacity, Image as NativeImage } from 'react-native';
import styles from './Pet.styles';

type Props = {
  side: 'left' | 'right';
  source: any;
  onPress?: () => void;
};

export const FloatingButton: React.FC<Props> = ({ side, source, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.floatingButton, side === 'left' ? styles.left : styles.right]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <NativeImage source={source} style={styles.floatingIcon} />
    </TouchableOpacity>
  );
};
export default FloatingButton;
