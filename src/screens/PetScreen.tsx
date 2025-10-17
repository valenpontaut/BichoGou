import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Pet } from '../features/pet';

export const PetScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Mi Mascota Virtual 🐾</Text>
        <Text style={styles.subtitle}>¡Interactúa con tu mascota!</Text>
        
        {/* Componente de la Mascota */}
        <View style={styles.petSection}>
          <Pet />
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
});
