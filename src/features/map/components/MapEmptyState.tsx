import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../../styles/theme';

type MapEmptyStateProps = {
  visible: boolean;
  totalExperiences: number;
};

export const MapEmptyState: React.FC<MapEmptyStateProps> = ({ visible, totalExperiences }) => {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>No hay experiencias con ubicación disponible</Text>
      <Text style={styles.subtitle}>Total de experiencias: {totalExperiences}</Text>
      {totalExperiences > 0 && (
        <Text style={styles.subtitle}>
          Las experiencias necesitan tener coordenadas (lat/long) para aparecer en el mapa
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: SPACING.xl,
    left: SPACING.md,
    right: SPACING.md,
    backgroundColor: COLORS.secondaryBackground,
    padding: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  title: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.greyText,
    textAlign: 'center',
    marginTop: SPACING.sm / 2,
  },
});

