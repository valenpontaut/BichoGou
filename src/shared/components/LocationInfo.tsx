import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';

interface LocationInfoProps {
  locationName: string;
  onNavigatePress: () => void;
}

export const LocationInfo: React.FC<LocationInfoProps> = ({ locationName, onNavigatePress }) => {
  return (
    <View style={styles.locationContainer}>
      <View style={styles.rowIconText}>
        <Ionicons name="location-outline" size={18} color={COLORS.mainText} />
        <Text style={styles.location}>{locationName}</Text>
      </View>
      <TouchableOpacity onPress={onNavigatePress} style={styles.rowIconText} accessibilityRole="link">
        <Ionicons name="navigate-outline" size={18} color={COLORS.primary} />
        <Text style={styles.link}>Cómo llegar</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  locationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  rowIconText: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: SPACING.sm 
  },
  location: { 
    fontSize: FONT_SIZE.Regular2, 
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText 
  },
  link: { 
    fontSize: FONT_SIZE.Regular2, 
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.primary
  },
});
