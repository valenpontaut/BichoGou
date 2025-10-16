import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { PetMood } from '../types/pet.types';

interface PetVisualProps {
  mood: PetMood;
  scale: Animated.SharedValue<number>;
  rotation: Animated.SharedValue<number>;
}

export const PetVisual: React.FC<PetVisualProps> = ({ mood, scale, rotation }) => {
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { rotate: `${rotation.value}deg` },
      ],
    };
  });

  // Definir colores según el mood
  const getBodyColor = () => {
    switch (mood) {
      case 'happy':
        return '#FFD700'; // Dorado
      case 'excited':
        return '#FF69B4'; // Rosa brillante
      case 'sleepy':
        return '#B0C4DE'; // Azul suave
      default:
        return '#87CEEB'; // Azul cielo
    }
  };

  // Definir ojos según el mood
  const renderEyes = () => {
    if (mood === 'sleepy') {
      // Ojos cerrados (líneas)
      return (
        <>
          <Path d="M 40 60 Q 50 65 60 60" stroke="#333" strokeWidth="3" fill="none" />
          <Path d="M 90 60 Q 100 65 110 60" stroke="#333" strokeWidth="3" fill="none" />
        </>
      );
    }

    if (mood === 'excited') {
      // Ojos grandes y brillantes
      return (
        <>
          <Circle cx="50" cy="60" r="12" fill="#333" />
          <Circle cx="45" cy="55" r="4" fill="#FFF" />
          <Circle cx="100" cy="60" r="12" fill="#333" />
          <Circle cx="95" cy="55" r="4" fill="#FFF" />
        </>
      );
    }

    // Ojos normales
    return (
      <>
        <Circle cx="50" cy="60" r="8" fill="#333" />
        <Circle cx="46" cy="57" r="3" fill="#FFF" />
        <Circle cx="100" cy="60" r="8" fill="#333" />
        <Circle cx="96" cy="57" r="3" fill="#FFF" />
      </>
    );
  };

  // Definir boca según el mood
  const renderMouth = () => {
    if (mood === 'happy' || mood === 'excited') {
      // Sonrisa
      return <Path d="M 55 90 Q 75 105 95 90" stroke="#333" strokeWidth="3" fill="none" />;
    }

    if (mood === 'sleepy') {
      // Boca pequeña
      return <Circle cx="75" cy="95" r="3" fill="#333" />;
    }

    // Boca neutral
    return <Path d="M 60 95 L 90 95" stroke="#333" strokeWidth="3" />;
  };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Svg width={150} height={150} viewBox="0 0 150 150">
        {/* Cuerpo (círculo principal) */}
        <Circle cx="75" cy="75" r="60" fill={getBodyColor()} />
        
        {/* Mejillas */}
        <Circle cx="35" cy="75" r="10" fill="#FFB6C1" opacity={0.5} />
        <Circle cx="115" cy="75" r="10" fill="#FFB6C1" opacity={0.5} />
        
        {/* Ojos */}
        {renderEyes()}
        
        {/* Boca */}
        {renderMouth()}
      </Svg>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

