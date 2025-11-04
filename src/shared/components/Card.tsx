import React, { useState } from 'react';
import { 
  View, 
  StyleSheet, 
  ViewStyle, 
  TouchableOpacity,
  Pressable 
} from 'react-native';
import { COLORS } from '../../styles/theme';

interface CardProps {
  children: React.ReactNode;
  backgroundColor?: string;
  shadowColor?: string;
  shadowOffset?: { x: number; y: number };
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  padding?: number;
  style?: ViewStyle;
  onPress?: () => void;
  pressable?: boolean;
  highlightBorders?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  padding = 0,
  backgroundColor = COLORS.mainBackground,
  onPress,
  pressable = false,
  highlightBorders = false,
}) => {
  const [isPressed, setIsPressed] = useState(false);
  const shadowOffset = { x: 4, y: 4 };
  const borderRadius = 12;
  const borderWidth = 0;
  const borderColor = 'transparent';

  const cardStyle: ViewStyle = {
    backgroundColor: backgroundColor,
    borderRadius,
    ...(padding > 0 && { padding }),
    zIndex: 1,
    ...(borderWidth > 0 && {
      borderWidth,
      borderColor,
    }),
    ...(highlightBorders && {
      borderTopWidth: borderWidth || 2,
      borderLeftWidth: borderWidth || 2,
      borderTopColor: 'rgba(255, 255, 255, 0.5)',
      borderLeftColor: 'rgba(255, 255, 255, 0.5)',
    }),
    ...(isPressed && pressable && {
      transform: [
        { translateX: shadowOffset.x },
        { translateY: shadowOffset.y }
      ],
    }),
  };

  const shadowStyle: ViewStyle = {
    position: 'absolute',
    top: shadowOffset.y,
    left: shadowOffset.x,
    right: -shadowOffset.x,
    bottom: -shadowOffset.y,
    backgroundColor: COLORS.shadow,
    opacity: 0.6,
    borderRadius,
    zIndex: 0,
  };

  const content = (
    <>
      {/* Sombra - solo visible si no está presionado */}
      {!(isPressed && pressable) && <View style={[style, shadowStyle]} />}
      
      {/* Card principal */}
      <View style={[styles.card, cardStyle, style]}>
        {children}
      </View>
    </>
  );

  if (onPress && pressable) {
    return (
      <Pressable
        style={styles.container}
        onPress={onPress}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
      >
        {content}
      </Pressable>
    );
  }

  if (onPress) {
    return (
      <TouchableOpacity
        style={styles.container}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {content}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  card: {
    overflow: 'hidden',
  },
});

// Variantes predefinidas para usar en toda la app
export const CardVariants = {
  // Card grande para elementos destacados
  large: {
    shadowOffset: { x: 5, y: 5 },
    borderRadius: 16,
    borderWidth: 3,
  },
  
  // Card mediana para secciones
  medium: {
    shadowOffset: { x: 4, y: 4 },
    borderRadius: 12,
    borderWidth: 2,
  },
  
  // Card pequeña para items de lista
  small: {
    shadowOffset: { x: 3, y: 3 },
    borderRadius: 8,
    borderWidth: 2,
  },
  
  // Card con bordes iluminados
  highlighted: {
    shadowOffset: { x: 4, y: 4 },
    borderRadius: 12,
    borderWidth: 3,
    highlightBorders: true,
  },
  
  // Botón con efecto de presión
  button: {
    shadowOffset: { x: 3, y: 3 },
    borderRadius: 8,
    padding: 12,
    borderWidth: 2,
    pressable: true,
  },
};