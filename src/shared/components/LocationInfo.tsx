import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface LocationInfoProps {
  locationName: string;
  onNavigatePress: () => void;
}

export const LocationInfo: React.FC<LocationInfoProps> = ({ locationName, onNavigatePress }) => {
  return (
    <View style={styles.locationContainer}>
      <View style={styles.rowIconText}>
        <Ionicons name="location-outline" size={18} color="#3c3c43" />
        <Text style={styles.location}>{locationName}</Text>
      </View>
      <TouchableOpacity onPress={onNavigatePress} style={styles.rowIconText} accessibilityRole="link">
        <Ionicons name="navigate-outline" size={18} color="#2e67ff" />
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
    marginTop: 8,
  },
  rowIconText: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 8 
  },
  location: { 
    fontSize: 16, 
    color: "#333" 
  },
  link: { 
    fontSize: 16, 
    color: "#2e67ff", 
    fontWeight: "600" 
  },
});
