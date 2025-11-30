import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PetCreator } from '../features/pet/components/PetCreator';
import { usePet, PetType } from '../features/pet/context/PetContext';
import { auth, onAuthStateChanged } from '../lib/firebase';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { createUser, newUser, Pet } from '../services/user';

interface PetCreationScreenProps {
  onComplete?: () => void;
}

export const PetCreationScreen: React.FC<PetCreationScreenProps> = ({ onComplete }) => {
  const { setPet } = usePet();
  // Función que se ejecutará al presionar el botón "Comenzar"
  const handleCreationComplete = async (name: string, appearance: string) => {
    // ESTE ES EL PUNTO CLAVE DE INTEGRACIÓN CON FIREBASE Y NAVEGACIÓN
    console.log(`Mascota lista: ${name} (${appearance}).`);
    // FUTURO: 
    // 1. Llamar a una función para guardar 'name' y 'appearance' en Firestore.
    // 2. Navegar a la pantalla principal (MainApp).
    // Guardar en contexto la mascota seleccionada
    // Normalize type
    const type = appearance as PetType;

    const petData: Pet = {
      name: name,
      type,
      level: 1,
      xp: 0,
      stats: {
        hambre: 100,
        energia: 100,
        diversion: 100,
      },
      // runtime defaults
      happiness: 0,
      energy: 100,
      createdAt: new Date().toISOString(),
    };

    try {
      // set context first so UI updates immediately — include full petData so UI shows correct initial stats
      setPet(petData as any);

      // persist to Firestore under users/{uid}.merge pet field
      const uid = auth.currentUser?.uid;
      const user_name = auth.currentUser?.displayName;
      console.log('Guardando mascota para usuario', uid, user_name);
      if (uid) {
        createUser(uid, newUser(user_name || '', petData));
      } else {
        // If auth hasn't propagated yet (race after signup), wait for the auth state once
        console.warn('Usuario no autenticado todavía - esperaré a que auth esté listo para guardar la mascota');
        const unsub = onAuthStateChanged(auth, async (user) => {
          if (!user) return;
          try {
            createUser(user.uid, newUser(user.displayName || '', petData as Pet));
          } catch (e) {
            console.warn('Error guardando la mascota tras auth', e);
          } finally {
            unsub();
          }
        });
      }
    } catch (e) {
      console.warn('Error guardando la mascota en Firebase', e);
    }

    onComplete?.();
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        
        {/* TÍTULOS */}
        <Text style={styles.title}>¡Crea tu BichoGou!</Text>
        <Text style={styles.subtitle}>Selecciona una apariencia y asígnale un nombre único.</Text>
        
        {/* COMPONENTE DE LÓGICA DE CREACIÓN */}
        <View style={styles.creatorSection}>
          <PetCreator onCreationComplete={handleCreationComplete} />
        </View>
        
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.mainBackground,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingTop: 60,
  },
  title: {
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.titles,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    color: COLORS.mainText,
  },
  subtitle: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    color: COLORS.text,
  },
  creatorSection: {
    flex: 1,
  },
});