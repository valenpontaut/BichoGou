import React, { useState } from 'react';
import { TouchableOpacity, ImageBackground, StyleSheet } from 'react-native';
import { ThemeType } from '../../features/pet/hooks/useTheme';

type ButtonType = 'add';

type LittlePixelButtonProps = {
  theme: ThemeType;
  type: ButtonType;
  onPress: () => void;
};

const BUTTON_IMAGES = {
  add: {
    default: require('../../../assets/pixel-arts/littleButtons/default-button-add.png'),
    bear: require('../../../assets/pixel-arts/littleButtons/default-button-add.png'),
    fox: require('../../../assets/pixel-arts/littleButtons/default-button-add.png'),
    frog: require('../../../assets/pixel-arts/littleButtons/frog-button-add.png'),
  },
};

const BUTTON_IMAGES_PRESSED = {
  add: {
    default: require('../../../assets/pixel-arts/littleButtons/default-reversed-button-add.png'),
    bear: require('../../../assets/pixel-arts/littleButtons/default-reversed-button-add.png'),
    fox: require('../../../assets/pixel-arts/littleButtons/default-reversed-button-add.png'),
    frog: require('../../../assets/pixel-arts/littleButtons/frog-reversed-button-add.png'),
  },
};

const BUTTON_SIZE = 56;

export const LittlePixelButton: React.FC<LittlePixelButtonProps> = ({ 
  theme,
  type,
  onPress,
}) => {
  const [pressed, setPressed] = useState(false);
  
  const buttonImage = pressed ? BUTTON_IMAGES_PRESSED[type][theme] : BUTTON_IMAGES[type][theme];

  const handlePress = () => {
    setPressed(true);
    setTimeout(() => setPressed(false), 400);
    onPress?.();
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      <ImageBackground
        source={buttonImage}
        style={styles.button}
        resizeMode="stretch"
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
  },
});
