// src/features/pet/components/Pet.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { PetVisual } from './PetVisual'; // 🧸 tu osito animado
import { COLORS, FONT_SIZE, SPACING } from '../../../styles/theme';
import { usePet } from '../context/PetContext';
import { usePetState } from '../hooks/usePetState';

export type PetType = 'bear' | 'fox' | 'frog';

type PetProps = {
  type?: PetType; // puede venir o no
};


export const Pet = ({ type = 'bear' }) => {
  const { pet } = usePet();

  // Determine the visual type to show (prop fallback to context)
  const petType = pet?.type ?? (type as PetType);

  // Build an initial PetState from stored pet values (Firestore may store happiness/energy/mood)
  const initialState = {
    mood: (pet?.mood as any) ?? 'neutral',
    happiness: typeof pet?.happiness === 'number'
      ? pet!.happiness!
      : pet?.stats && typeof pet.stats.aburrimiento === 'number'
      ? Math.round((1 - pet.stats.aburrimiento) * 100)
      : 50,
    energy: typeof pet?.energy === 'number'
      ? pet!.energy!
      : pet?.stats && typeof pet.stats.cansancio === 'number'
      ? Math.round((1 - pet.stats.cansancio) * 100)
      : 100,
  };

  const { petState } = usePetState(initialState);

  const displayName = pet?.name ?? 'BichoGou';
  const displayLevel = pet?.level ?? 1;
  const displayXp = pet?.xp ?? 0;

  // Map the older stats object to label/value pairs for display (fallbacks)
  const needs = pet?.stats ?? {
    aburrimiento: Math.round((100 - petState.happiness) / 100 * 1) /* 0-1 */, 
    cansancio: Math.round((100 - petState.energy) / 100 * 1),
    hambre: 0,
    sed: 0,
  };

  return (
    <ScrollView style={styles.container}>
      {/* animacion */}
      <View style={styles.avatarSection}>
        <PetVisual type={petType as PetType} />
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.level}>Nivel {displayLevel}</Text>
        <Text style={styles.xp}>{displayXp} XP</Text>
      </View>

      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Necesidades</Text>
        {Object.entries(needs).map(([key, value]) => {
          // ensure value is a 0-1 number
          const v = typeof value === 'number' ? value : 0;
          const pct = Math.round(v * 100);
          return (
            <View key={key} style={styles.statRow}>
              <Text style={styles.statLabel}>{key[0].toUpperCase() + key.slice(1)}</Text>

              <View style={styles.progressBarBackground}>
                <View style={[styles.progressBarFill, { width: `${pct}%` }]} />
              </View>

              <Text style={styles.percent}>{pct}%</Text>
            </View>
          );
        })}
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
