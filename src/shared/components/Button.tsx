import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { COLORS, FONT_FAMILY, FONT_SIZE } from '../../styles/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  testID?: string;
}

export const Button: React.FC<ButtonProps> = ({ 
  title, 
  onPress, 
  variant = 'primary', 
  disabled = false,
  testID
}) => {
  const buttonStyle: ViewStyle = {
    ...styles.button,
    ...(variant === 'primary' ? styles.primaryButton : styles.secondaryButton),
    ...(disabled ? styles.disabledButton : {})
  };

  const textStyle: TextStyle = {
    ...styles.text,
    ...(variant === 'primary' ? styles.primaryText : styles.secondaryText),
    ...(disabled ? styles.disabledText : {})
  };

  return (
    <TouchableOpacity 
      style={buttonStyle} 
      onPress={onPress}
      disabled={disabled}
      testID="button"
    >
      <Text style={textStyle}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  disabledButton: {
    backgroundColor: COLORS.text,
    borderColor: COLORS.text,
  },
  text: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.highlightedText,
  },
  primaryText: {
    color: COLORS.mainBackground,
  },
  secondaryText: {
    color: COLORS.primary,
  },
  disabledText: {
    color: COLORS.text,
  },
});
