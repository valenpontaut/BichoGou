import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Pet } from '../features/pet';
import { COLORS, FONT_SIZE, SPACING } from '../styles/theme';
import { usePet } from '../features/pet/context/PetContext';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';

type PetScreenProps = {
  onRequestPetCreation?: () => void;
};

export const PetScreen: React.FC<PetScreenProps> = ({ onRequestPetCreation }) => {
  const { pet } = usePet();

  const petType = pet?.type ?? null;

  return (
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
            <Pet type={petType} />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.border,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
    paddingTop: SPACING.xxl,
  },
  title: {
    fontSize: FONT_SIZE.H1,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: SPACING.sm,
    color: COLORS.textSecondary,
  },
  subtitle: {
    fontSize: FONT_SIZE.T2,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    color: COLORS.textSecondary,
  },
  petSection: {
    flex: 1,
    backgroundColor: COLORS.primaryLight,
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
    backgroundColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: SPACING.sm,
  },
  activeButton: {
    backgroundColor: COLORS.primaryLight,
  },
  selectorText: {
    fontSize: FONT_SIZE.T2, 
    fontWeight: '500',
  },
});
