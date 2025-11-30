import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Pet } from '../features/pet';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { usePet } from '../features/pet/context/PetContext';
import GridBackground from '../shared/components/gridBackgraound';

type PetScreenProps = {
  onRequestPetCreation?: () => void;
  onOpenAchievements?: () => void;
  onOpenSavedExperiences?: () => void;
};

export const PetScreen: React.FC<PetScreenProps> = ({ onRequestPetCreation, onOpenAchievements, onOpenSavedExperiences }) => {
  const { pet } = usePet();

  const petType = pet?.type ?? null;

  return (
    <GridBackground>
      <View style={styles.container}>
        <View style={styles.content}>
          {!petType ? (
            <View style={{ padding: SPACING.lg, alignItems: 'center' }}>
              <Text style={[styles.title, { marginBottom: SPACING.md }]}>Aún no tenés una mascota</Text>
              <Text style={styles.subtitle}>Crea tu BichoGou para verlo aquí.</Text>
              <TouchableOpacity
                style={[styles.selectorButton, { marginTop: SPACING.lg }]}
                onPress={() => onRequestPetCreation?.()}
              >
                <Text style={styles.selectorText}>Crear Mascota</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.petSection}>
              <Pet type={petType} onOpenAchievements={onOpenAchievements} onOpenSavedExperiences={onOpenSavedExperiences} />
            </View>
          )}
        </View>
      </View>
    </GridBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
    paddingTop: SPACING.xxl,
  },
  title: {
    fontSize: FONT_SIZE.Title1,
    fontFamily: FONT_FAMILY.titles,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    color: COLORS.mainText,
  },
  subtitle: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.regularText,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    color: COLORS.text,
  },
  petSection: {
    flex: 1,
    borderRadius: SPACING.lg,
    overflow: 'hidden',
  },
  selectorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  selectorButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: SPACING.sm,
  },
  activeButton: {
  },
  selectorText: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.highlightedText,
  },
});
