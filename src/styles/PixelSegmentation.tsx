import React, { useState } from 'react';
import { View, Text, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { getCurrentUser } from "../services/user";
import { FONT_FAMILY, FONT_SIZE, THEME_COLORS } from './theme';
import { ThemeType } from '../features/pet/hooks/useTheme';
import styles from '../features/pet/components/Pet.styles';

interface PixelSegmentationProps<T extends string> {
  theme: ThemeType
  tabs: T[]
  labels: string[]
  selected: T
  onPress: (tab: T) => void;
  style?: ViewStyle | ViewStyle[];
}

export const PixelSegmentation = <T extends string>({ theme, style, tabs, labels, selected, onPress }: PixelSegmentationProps<T>) => {
  const colors = THEME_COLORS[theme];

  const styles = StyleSheet.create({
    outerBorder: {
      borderWidth: 3,
      borderColor: colors.borderDark,
      marginTop: 20,
    },
    row: {
      flexDirection: 'row',
    },
    segment: {
      flex: 1,
      padding: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    selected: {
      backgroundColor: colors.colorBackground,
      borderColor: colors.borderLight,
      borderWidth: 3,
    },
    nonSelected: {
      backgroundColor: 'transparent',
    },
    selectedText: {
      color: colors.colorText,
      fontSize: FONT_SIZE.Button3,
      fontFamily: FONT_FAMILY.highlightedText,
      textTransform: 'uppercase',
    },
    text: {
      color: colors.text,
      fontSize: FONT_SIZE.Button3,
      fontFamily: FONT_FAMILY.highlightedText,
      textTransform: 'uppercase',
    },
  });

  return (
    <View style={[styles.outerBorder, style]}>
      <View style={styles.row}>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.segment,
              selected === tab ? styles.selected : styles.nonSelected
            ]}
            onPress={() => onPress(tab)}
          >
            <Text style={selected === tab ? styles.selectedText : styles.text}>
              {labels[index]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

