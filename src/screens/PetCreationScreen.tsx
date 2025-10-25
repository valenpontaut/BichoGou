import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PetCreator } from '../features/pet/components/PetCreator'; // componente de lógica
import { usePet, PetType } from '../features/pet/context/PetContext';
import { auth, db, doc, setDoc } from '../lib/firebase';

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

    const petData = {
      name,
      type,
      level: 1,
      xp: 0,
      stats: {
        aburrimiento: 0,
        cansancio: 0,
        hambre: 0,
        sed: 0,
      },
      createdAt: new Date().toISOString(),
    };

    try {
      // set context first so UI updates immediately
      setPet({ name, type });

      // persist to Firestore under users/{uid}.merge pet field
      const uid = auth.currentUser?.uid;
      if (uid) {
        await setDoc(doc(db, 'users', uid), { pet: petData }, { merge: true });
      } else {
        console.warn('Usuario no autenticado - no se guardó la mascota en Firebase');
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
    backgroundColor: '#FFFFFF', // Fondo Blanco (según Figma)
  },
  content: {
    flex: 1,
    paddingHorizontal: 20, // Espaciado lateral
    paddingTop: 60,
  },
  title: {
    fontSize: 24, // Título un poco más grande
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#000000', // Negro
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  creatorSection: {
    flex: 1,
  },
});