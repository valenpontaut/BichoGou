import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PetCreator } from '../features/pet/components/PetCreator'; // Importamos el componente de lógica

export const PetCreationScreen: React.FC = () => {
  // Función que se ejecutará al presionar el botón "Comenzar"
  const handleCreationComplete = (name: string, appearance: string) => {
    // ESTE ES EL PUNTO CLAVE DE INTEGRACIÓN CON FIREBASE Y NAVEGACIÓN
    console.log(`Mascota lista: ${name} (${appearance}). ¡Ahora a guardar en Firebase y navegar!`);
    
    // FUTURO: 
    // 1. Llamar a una función para guardar 'name' y 'appearance' en Firestore.
    // 2. Navegar a la pantalla principal (MainApp).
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
    // Aquí puedes poner un fondo si quieres separar visualmente el formulario
  },
});