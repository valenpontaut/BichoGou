// src/features/pet/components/Pet.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { PetVisual } from './PetVisual'; // 🧸 tu osito animado
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../../styles/theme';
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
  const initialState = React.useMemo(() => ({
    mood: (pet?.mood as any) ?? 'neutral',
    happiness: typeof pet?.happiness === 'number'
      ? pet!.happiness!
      : 0,
    energy: typeof pet?.energy === 'number'
      ? pet!.energy!
      : pet?.stats && typeof pet.stats.cansancio === 'number'
      ? Math.round((1 - pet.stats.cansancio) * 100)
      : 100,
  }), [pet?.mood, pet?.happiness, pet?.energy, pet?.stats]);

  const { petState, handleTap, handleLongPress, currentAction, startIncreasingHappiness, stopIncreasingHappiness } = usePetState(initialState);

  const displayName = pet?.name ?? 'BichoGou';
  const displayLevel = pet?.level ?? 1;
  const displayXp = pet?.xp ?? 0;

  // Map the older stats object to label/value pairs for display (fallbacks)
  const needs = pet?.stats ?? {
    aburrimiento: (100 - petState.happiness) / 100,
    cansancio: (100 - petState.energy) / 100,
    hambre: 0,
    sed: 0,
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* animacion */}
      <View style={styles.avatarSection}>
        <Pressable
          onPress={handleTap}
          onLongPress={handleLongPress}
          onPressIn={() => startIncreasingHappiness(2, 200)}
          onPressOut={() => stopIncreasingHappiness()}
        >
          <PetVisual
            type={petType as PetType}
            mood={petState.mood}
            happiness={petState.happiness}
            energy={petState.energy}
            currentAction={currentAction}
          />
        </Pressable>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.level}>Nivel {displayLevel}</Text>
        <Text style={styles.xp}>{displayXp} XP</Text>

        {/* Felicidad como tarjeta separada (fuera de Necesidades) */}
        <View style={styles.happinessCard}>
          <Text style={styles.happinessLabel}>Felicidad</Text>
          <View style={styles.happinessRow}>
            <View style={styles.progressBarBackground}>
              <View style={[styles.progressBarFill, { width: `${Math.round(petState.happiness)}%` }]} />
            </View>
            <Text style={styles.percent}>{Math.round(petState.happiness)}%</Text>
          </View>
        </View>
      </View>

  <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Necesidades</Text>
        {Object.entries(needs).map(([key, value]) => {
          // ensure value is a 0-1 number
          const v = typeof value === 'number' ? value : 0;
          const pct = Math.round(v);
          return (
            <View key={key} style={styles.statRow}>
              {/* Header: label and percent on the same line */}
              <View style={styles.statHeader}>
                <Text style={styles.statLabel}>{key[0].toUpperCase() + key.slice(1)}</Text>
                <Text style={styles.percentInline}>{pct}%</Text>
              </View>

              <View style={styles.progressBarBackground}>
                <View style={[styles.progressBarFill, { width: `${pct}%` }]} />
              </View>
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
    backgroundColor: COLORS.mainBackground,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
  },
  header: {
    fontSize: FONT_SIZE.Title1,
    fontFamily: FONT_FAMILY.highlightedText,
    marginBottom: SPACING.lg,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  name: {
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.highlightedText,
    marginTop: SPACING.md,
  },
  level: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  xp: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.primary,
  },
  statsSection: {
    marginTop: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.boldText,
    marginBottom: SPACING.md,
  },
  statRow: {
    marginBottom: SPACING.lg,
  },
  statHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statLabel: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    marginBottom: SPACING.sm,
  },
  progressBarBackground: {
    width: '100%',
    height: SPACING.sm,
    borderRadius: SPACING.sm,
    backgroundColor: COLORS.secondaryBackground,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: SPACING.xl,
  },
  percent: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  percentInline: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  happinessCard: {
    width: '100%',
    backgroundColor: COLORS.mainBackground,
    borderRadius: SPACING.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
    alignItems: 'center',
  },
  happinessLabel: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.boldText,
    marginBottom: SPACING.sm,
  },
  happinessRow: {
    width: '80%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // ensure the ScrollView content can grow to fill the screen and leave room at the bottom
  scrollContent: {
    flexGrow: 1,
    paddingBottom: SPACING.xl * 2,
  },
});
