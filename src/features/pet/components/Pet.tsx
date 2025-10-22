// src/features/pet/components/Pet.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { PetVisual } from './PetVisual'; // 🧸 tu osito animado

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
    <View style={styles.container}>
      <Text style={styles.header}>Estado</Text>

      {/* animacionnn */}
      <View style={styles.avatarSection}>
        <PetVisual type={type as PetType}  />
        <Text style={styles.name}>{pet.name}</Text>
        <Text style={styles.level}>Nivel {pet.level}</Text>
        <Text style={styles.xp}>{pet.xp} XP</Text>
      </View>

      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Necesidades</Text>
        <ScrollView>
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
        </ScrollView>
      </View>
    </View>
  );
};

export default Pet;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  header: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 12,
  },
  level: {
    color: '#666',
    marginTop: 4,
  },
  xp: {
    color: '#aaa',
  },
  statsSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  statRow: {
    marginBottom: 20,
  },
  statLabel: {
    fontSize: 14,
    marginBottom: 6,
  },
  progressBarBackground: {
    width: '100%',
    height: 8,
    borderRadius: 8,
    backgroundColor: '#e6ebf0',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#000',
    borderRadius: 8,
  },
  percent: {
    fontSize: 12,
    color: '#777',
    marginTop: 4,
  },
});
