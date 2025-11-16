import React, { useState } from 'react';
import { TouchableOpacity, ImageBackground, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeType } from '../../features/pet/hooks/useTheme';
import { COLORS } from '../../styles/theme';

type ButtonType = 'add' | 'map';

type LittlePixelButtonProps = {
  theme: ThemeType;
  type: ButtonType;
  onPress: () => void;
  showListIcon?: boolean; // Si es true, muestra icono de lista, si es false muestra mapa
};

const BUTTON_IMAGES = {
  add: {
    default: require('../../../assets/pixel-arts/littleButtons/default-button-add.png'),
    bear: require('../../../assets/pixel-arts/littleButtons/default-button-add.png'),
    fox: require('../../../assets/pixel-arts/littleButtons/default-button-add.png'),
    frog: require('../../../assets/pixel-arts/littleButtons/frog-button-add.png'),
  },
  map: {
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
  map: {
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
  showListIcon = false,
}) => {
  const [pressed, setPressed] = useState(false);
  
  const buttonImage = pressed ? BUTTON_IMAGES_PRESSED[type][theme] : BUTTON_IMAGES[type][theme];

  const handlePress = () => {
    setPressed(true);
    setTimeout(() => setPressed(false), 400);
    onPress?.();
  };

  const iconName = type === 'map' 
    ? (showListIcon ? 'list' : 'map')
    : 'add-outline';

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      <ImageBackground
        source={buttonImage}
        style={styles.button}
        resizeMode="stretch"
      >
        {type === 'map' && (
          <View style={styles.iconContainer}>
            <Ionicons 
              name={iconName} 
              size={24} 
              color={COLORS.primary} 
            />
          </View>
        )}
      </ImageBackground>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
});
