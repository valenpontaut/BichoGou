import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { COLORS, FONT_SIZE, SPACING } from '../../../styles/theme'; 

  interface PetCreatorProps {
  onCreationComplete: (name: string, appearance: string) => void;
}

// Usar los mismos ids que PetVisual/ PetType: 'bear' | 'fox' | 'frog'
// Añadimos `selectedImage` para mostrar una pose alternativa cuando la opción está seleccionada
const PET_APPEARANCES = [
  {
    id: 'bear',
    label: 'Oso',
    image: require('../../../../assets/osito/default_1.png'),
    selectedImage: require('../../../../assets/osito/default_hi_talk.png'),
  },
  {
    id: 'frog',
    label: 'Sapo',
    image: require('../../../../assets/sapito/default_1.png'),
    selectedImage: require('../../../../assets/sapito/default_3_eat.png'),
  },
  {
    id: 'fox',
    label: 'Zorro',
    image: require('../../../../assets/zorrito/default_1.png'),
    // el repo tiene varias variantes para zorrito; usamos "center_dance" como alternativa visible
    selectedImage: require('../../../../assets/zorrito/default_center_dance.png'),
  },
];

export const PetCreator: React.FC<PetCreatorProps> = ({ onCreationComplete }) => {
  const [petName, setPetName] = useState('');
  const [selectedAppearance, setSelectedAppearance] = useState(PET_APPEARANCES[0].id);

  const handleCreate = () => {
    if (petName.trim()) {
      onCreationComplete(petName.trim(), selectedAppearance);
    } else {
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
            <Image
              source={selectedAppearance === pet.id && pet.selectedImage ? pet.selectedImage : pet.image}
              style={styles.petImage}
            />
            
            <Text 
              style={[
                styles.petOptionText, 
                selectedAppearance === pet.id && styles.activePetOptionText
              ]}
            >
              {pet.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 2. CAMPO DE NOMBRE */}
      <Text style={styles.label}>2. Dale un Nombre:</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: Bicho, Chispa, Osito"
        value={petName}
        onChangeText={setPetName}
        maxLength={15}
      />

      {/* 3. BOTÓN DE CREACIÓN*/}
      <TouchableOpacity style={styles.button} onPress={handleCreate}>
        <Text style={styles.buttonText}>Comenzar</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
    padding: SPACING.md, 
  },
  label: {
    fontSize: FONT_SIZE.T2, 
    fontWeight: '600',
    marginTop: SPACING.md, 
    marginBottom: SPACING.sm, 
    color: COLORS.textPrimary, 
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.background, 
    padding: SPACING.lg - SPACING.sm, 
    borderRadius: SPACING.sm,
    fontSize: FONT_SIZE.T2, 
    backgroundColor: COLORS.surface, 
    marginBottom: SPACING.md, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  selectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.lg,
    marginTop: SPACING.sm,
  },
  petOption: {
    alignItems: 'center',
    padding: SPACING.sm, 
    borderRadius: SPACING.md,
    borderWidth: SPACING.sm,
    borderColor: 'transparent',
  },
  petOptionText: {
    fontWeight: '600',
    fontSize: FONT_SIZE.T3,
    color: COLORS.textSecondary
  },
  activePetOptionText: {
    color: COLORS.textPrimary, // Color de texto primario si está seleccionado
  },
  selectedPet: {
    borderColor: COLORS.primary,      // Azul del logo
    backgroundColor: COLORS.surface,  // Blanco, para buen contraste
    borderWidth: 4,                 //
  },

  petImage: {
    width: 70,
    height: 70,
    borderRadius: SPACING.xl,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: COLORS.background,
    resizeMode: 'cover',
  },
  // ESTILOS CLAVE DEL BOTÓN
  button: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md + 2, 
    borderRadius: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.xl, 
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: SPACING.sm },
    shadowOpacity: 0.3,
    shadowRadius: SPACING.sm,
    elevation: SPACING.sm,
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: FONT_SIZE.T1, 
    fontWeight: 'bold', 
  },
});
