import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';

interface PetCreatorProps {
  onCreationComplete: (name: string, appearance: string) => void;
}

// MOCK DE APARIENCIAS
const PET_APPEARANCES = [
  { id: 'dog', label: 'Perrito' }, 
  { id: 'cat', label: 'Gatito' },
  { id: 'bird', label: 'Pajarito' }, 
];

export const PetCreator: React.FC<PetCreatorProps> = ({ onCreationComplete }) => {
  const [petName, setPetName] = useState('');
  const [selectedAppearance, setSelectedAppearance] = useState(PET_APPEARANCES[0].id);

  const handleCreate = () => {
    if (petName.trim()) {
      onCreationComplete(petName.trim(), selectedAppearance);
    } else {
      // En React Native, es mejor usar un modal o una notificación en lugar de alert()
      console.warn('¡El BichoGou necesita un nombre!'); 
    }
  };

  return (
    <View style={styles.formContainer}>
      
      {/* 1. SELECCIÓN DE APARIENCIA */}
      <Text style={styles.label}>1. Elige su Apariencia:</Text>
      <View style={styles.selectionContainer}>
        {PET_APPEARANCES.map((pet) => (
          <TouchableOpacity
            key={pet.id}
            onPress={() => setSelectedAppearance(pet.id)}
            style={[
              styles.petOption,
              selectedAppearance === pet.id && styles.selectedPet,
            ]}
          >
            {/* Placeholder Visual de la Mascota */}
            <View style={styles.placeholderPet} />
            <Text style={{ fontWeight: '600' }}>{pet.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 2. CAMPO DE NOMBRE */}
      <Text style={styles.label}>2. Dale un Nombre:</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: Bicho, GuauGuau, Mishi"
        placeholderTextColor="#B0B0B0" // Color sutil para el placeholder
        value={petName}
        onChangeText={setPetName}
        maxLength={15}
      />

      {/* 3. BOTÓN DE CREACIÓN (AZUL VIBRANTE) */}
      <TouchableOpacity style={styles.button} onPress={handleCreate}>
        <Text style={styles.buttonText}>Comenzar</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
    padding: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '600', // Semibold
    marginTop: 15,
    marginBottom: 5,
    color: '#000000',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0', // Gris claro para el borde
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
    // Sombra sutil para darle profundidad al input
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  selectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    marginTop: 10,
  },
  petOption: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedPet: {
    // Usamos el azul principal para el borde de la selección activa
    borderColor: '#44B0F7', 
    backgroundColor: '#E6F4FF', // Un azul muy claro para el fondo de la selección
  },
  placeholderPet: {
    width: 70, // Un poco más grande para destacar
    height: 70,
    backgroundColor: '#D9D9D9', 
    borderRadius: 35,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#F0F0F0', // Borde interno claro
  },
  // ==============================================
  // ESTILOS CLAVE DEL BOTÓN (AZUL VIBRANTE)
  // ==============================================
  button: {
    backgroundColor: '#44B0F7', // Azul Vibrante de Figma
    padding: 18, // Ligeramente más padding para que se vea robusto
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 40,
    // Sombra más pronunciada para darle efecto "elevado"
    shadowColor: '#44B0F7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonText: {
    color: 'white', 
    fontSize: 18,
    fontWeight: 'bold', // Negrita
  },
});
