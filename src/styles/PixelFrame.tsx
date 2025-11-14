import React, { useState } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { getCurrentUser } from "../services/user";
import { THEME_COLORS } from './theme';
import { ThemeType } from '../features/pet/hooks/useTheme';

interface PixelFrameProps {
  theme: ThemeType
  background?: boolean;
  highlighted?: boolean;
  style?: ViewStyle | ViewStyle[];
  children?: React.ReactNode;
}

export const PixelFrame: React.FC<PixelFrameProps> = ({ theme , background = false, highlighted = false, style, children }) => {
  const colors = THEME_COLORS[theme];

  return (
    <View style={[{
      borderWidth: 3,
      borderColor: highlighted? colors.highlights : colors.borderDark,
      backgroundColor: background ? colors.secondaryBackground : 'transparent',
    }, style]}>
      <View style={[{
        borderWidth: 3,
        borderColor: colors.borderLight,
        width: '100%',
        height: '100%',
      }]}>
        {children}
      </View>
    </View>
  );
};