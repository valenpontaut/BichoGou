import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Pet } from '../features/pet';

export const PetScreen: React.FC = () => {
  const [petType, setPetType] = useState<'bear' | 'fox' | 'frog'>('bear');
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Mi Mascota Virtual 🐾</Text>
        <Text style={styles.subtitle}>¡Interactúa con tu mascota!</Text>
        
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
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
  },
  petSection: {
    flex: 1,
    backgroundColor: '#F0F8FF',
    borderRadius: 20,
    overflow: 'hidden',
  },
    selectorRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 12,
  },
  selectorButton: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  activeButton: {
    backgroundColor: '#cce5ff',
  },
  selectorText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
