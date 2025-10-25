import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Pet } from '../features/pet';
import { COLORS, FONT_SIZE, SPACING } from '../styles/theme';

export const PetScreen: React.FC = () => {
  const [petType, setPetType] = useState<'bear' | 'fox' | 'frog'>('bear');
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.selectorRow}>
          <TouchableOpacity
            style={[
              styles.selectorButton,
              petType === 'bear' && styles.activeButton,
            ]}
            onPress={() => setPetType('bear')}
          >
            <Text style={styles.selectorText}>Oso</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.selectorButton,
              petType === 'fox' && styles.activeButton,
            ]}
            onPress={() => setPetType('fox')}
          >
            <Text style={styles.selectorText}>Zorro</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.selectorButton,
              petType === 'frog' && styles.activeButton,
            ]}
            onPress={() => setPetType('frog')}
          >
            <Text style={styles.selectorText}>Sapo</Text>
          </TouchableOpacity>

        </View>
        
        <View style={styles.petSection}>
          <Pet type={petType} />
        </View>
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
