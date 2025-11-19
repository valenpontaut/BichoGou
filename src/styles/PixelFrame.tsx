import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { THEME_COLORS } from './theme';
import { ThemeType } from '../features/pet/hooks/useTheme';

interface PixelFrameProps {
  theme: ThemeType;
  background?: boolean;
  highlighted?: boolean;
  style?: ViewStyle | ViewStyle[];
  children?: React.ReactNode;
}

const OUTER_BORDER = 3;
const INNER_BORDER = 3;

export const PixelFrame: React.FC<PixelFrameProps> = ({
  theme,
  background = false,
  highlighted = false,
  style,
  children,
}) => {
  const colors = THEME_COLORS[theme];

  return (
    <View
      style={[
        {
          borderWidth: OUTER_BORDER,
          borderColor: highlighted ? colors.highlights : colors.borderDark,
        },
        style,
      ]}
    >
      <View
        style={
          {
            borderWidth: INNER_BORDER,
            borderColor: colors.borderLight,
            padding: 8,
            backgroundColor: background ? colors.colorBackground : 'transparent',
          }
      }
      >
        {children}
      </View>
    </View>
  );
};
