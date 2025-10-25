// src/features/pet/components/Pet.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { PetVisual } from './PetVisual'; // 🧸 tu osito animado
import { COLORS, FONT_SIZE, SPACING } from '../../../styles/theme';

export type PetType = 'bear' | 'fox' | 'frog';

type PetProps = {
  type?: PetType; // puede venir o no
};


export const Pet = ({ type = 'bear' }) => {
  const pet = {
    name: 'Chispa',
    level: 3,
    xp: 1200,
    stats: {
      aburrimiento: 0.2,
      cansancio: 0.5,
      hambre: 0.8,
      sed: 0.1,
    },
  };

  return (
    <ScrollView style={styles.container}>
      {/* animacionnn */}
      <View style={styles.avatarSection}>
        <PetVisual type={type as PetType}  />
        <Text style={styles.name}>{pet.name}</Text>
        <Text style={styles.level}>Nivel {pet.level}</Text>
        <Text style={styles.xp}>{pet.xp} XP</Text>
      </View>

      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Necesidades</Text>
        {Object.entries(pet.stats).map(([key, value]) => (
          <View key={key} style={styles.statRow}>
            <Text style={styles.statLabel}>
              {key[0].toUpperCase() + key.slice(1)}
            </Text>

            <View style={styles.progressBarBackground}>
              <View
                style={[styles.progressBarFill, { width: `${value * 100}%` }]}
              />
            </View>

            <Text style={styles.percent}>{Math.round(value * 100)}%</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default Pet;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  header: {
    fontSize: FONT_SIZE.T1,
    fontWeight: '600',
    marginBottom: SPACING.lg,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  name: {
    fontSize: FONT_SIZE.H2,
    fontWeight: '600',
    marginTop: SPACING.md,
  },
  level: {
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  xp: {
    color: COLORS.placeholder,
  },
  statsSection: {
    marginTop: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.T2,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  statRow: {
    marginBottom: SPACING.lg,
  },
  statLabel: {
    fontSize: FONT_SIZE.T3,
    marginBottom: SPACING.xs,
  },
  progressBarBackground: {
    width: '100%',
    height: SPACING.sm,
    borderRadius: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.textPrimary,
    borderRadius: SPACING.sm,
  },
  percent: {
    fontSize: FONT_SIZE.T3,
    color: '#777',
    marginTop: SPACING.xs,
  },
});
