import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING, THEME_COLORS } from '../../../styles/theme'; 
import { PixelFrame } from '../../../styles/PixelFrame';
import { ThemeType } from '../hooks/useTheme';
import { PixelButton } from '../../../shared';

  interface PetCreatorProps {
  onCreationComplete: (name: string, appearance: string) => void;
}

// Usar los mismos ids que PetVisual/ PetType: 'bear' | 'fox' | 'frog'
// Añadimos `selectedImage` para mostrar una pose alternativa cuando la opción está seleccionada
const PET_APPEARANCES = [
  {
    id: 'bear',
    label: 'Oso',
    image: require('../../../../assets/osito/default_2.png'),
    selectedImage: require('../../../../assets/osito/default.png'),
  },
  {
    id: 'frog',
    label: 'Sapo',
    image: require('../../../../assets/sapito/default.png'),
    selectedImage: require('../../../../assets/sapito/default_2.png'),
  },
  {
    id: 'fox',
    label: 'Zorro',
    image: require('../../../../assets/zorrito/default.png'),
    // el repo tiene varias variantes para zorrito; usamos "center_dance" como alternativa visible
    selectedImage: require('../../../../assets/zorrito/default_2.png'),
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

  const PetOption: React.FC<{ pet: typeof PET_APPEARANCES[0] }> = ({ pet }) => {
    return (
      <View style={styles.petOption}>
        <Image
          source={selectedAppearance === pet.id && pet.selectedImage ? pet.selectedImage : pet.image}
          style={[styles.petImage, { borderColor: THEME_COLORS[pet.id as ThemeType].primary,} ]}
        />
        
        <Text 
          style={[
            styles.petOptionText, 
            selectedAppearance === pet.id && {color: THEME_COLORS[selectedAppearance as ThemeType].colorText,}
          ]}
        >
          {pet.label}
        </Text>
      </View>
    )
  };

  const SelectedPetOption: React.FC<{ pet: typeof PET_APPEARANCES[0] }> = ({ pet }) => {
    return (
      <PixelFrame theme={selectedAppearance as ThemeType}>
        <PetOption pet={pet} />
      </PixelFrame>
    )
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
            style={styles.petOption}
          >
          {
            selectedAppearance === pet.id 
            ? <SelectedPetOption pet={pet} />
            : <PetOption pet={pet} />
          }
          </TouchableOpacity>
        ))}
      </View>

      {/* 2. CAMPO DE NOMBRE */}
      <Text style={styles.label}>2. Dale un Nombre:</Text>
      <PixelFrame 
        theme={selectedAppearance as ThemeType} 
        background={true}>
        <TextInput
          style={styles.input}
          placeholder="Ej: Bicho, Chispa, Osito"
          value={petName}
          onChangeText={setPetName}
          maxLength={15}
        />
      </PixelFrame>

      {/* 3. BOTÓN DE CREACIÓN*/}
      <View style={{ padding: SPACING.xxl, alignItems: 'center' }}>
        <PixelButton 
          theme = {selectedAppearance as ThemeType}
          text={"COMENZAR"} 
          height={50}
          onPress={handleCreate}/>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
    padding: SPACING.sm, 
  },
  label: {
    fontSize: FONT_SIZE.Regular1, 
    fontWeight: '600',
    marginTop: SPACING.md, 
    marginBottom: SPACING.sm, 
    color: COLORS.mainText, 
  },
  input: {
    padding: SPACING.md, 
    fontSize: FONT_SIZE.Regular1, 
  },
  selectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SPACING.lg,
    marginTop: SPACING.sm,
  },
  petOption: {
    alignItems: 'center',
    padding: SPACING.xs, 
    borderWidth: SPACING.xs,
    borderColor: 'transparent',
  },
  petOptionText: {
    fontFamily: FONT_FAMILY.titles,
    fontSize: FONT_SIZE.ButtonPixel,
    color: COLORS.text
  },
  petImage: {
    width: 80,
    height: 80,
    borderRadius: SPACING.xxl,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    resizeMode: 'cover',
  },
});
