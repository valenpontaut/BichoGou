import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../../styles/theme';

type MapHeaderProps = {
  totalLocations: number;
};

export const MapHeader: React.FC<MapHeaderProps> = ({ totalLocations }) => {
  const locationLabel = totalLocations === 1 ? 'ubicación' : 'ubicaciones';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mapa de Experiencias</Text>
      <View style={styles.info}>
        <Text style={styles.subtitle}>
          {totalLocations} {locationLabel}
        </Text>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendIcon, { backgroundColor: COLORS.highlights }]}>
              <Ionicons name="calendar" size={12} color="#fff" />
            </View>
            <Text style={styles.legendText}>Eventos</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendIcon, { backgroundColor: COLORS.primary }]}>
              <Ionicons name="sparkles" size={12} color="#fff" />
            </View>
            <Text style={styles.legendText}>Actividades</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.md,
    paddingTop: 40,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.mainBackground,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
  },
  info: {
    marginTop: SPACING.sm / 2,
  },
  subtitle: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.greyText,
  },
  legend: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm / 2,
  },
  legendIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  legendText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.greyText,
  },
});


