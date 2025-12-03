import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import AppAlert from './AppAlert';

interface PhotoPickerProps {
  photos: string[];
  onPhotosChange: (photos: string[]) => void;
  maxPhotos?: number;
}

export const PhotoPicker: React.FC<PhotoPickerProps> = ({
  photos,
  onPhotosChange,
  maxPhotos = 5,
}) => {
  const [appAlertVisible, setAppAlertVisible] = useState(false);
  const [appAlertTitle, setAppAlertTitle] = useState('');
  const [appAlertMessage, setAppAlertMessage] = useState('');
  const pickImage = async () => {
    // Solicitar permisos
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setAppAlertTitle('Permisos');
      setAppAlertMessage('Necesitamos acceso a tu galería para agregar fotos');
      setAppAlertVisible(true);
      return;
    }

    // Abrir selector de imágenes
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      allowsMultipleSelection: true,
      selectionLimit: maxPhotos - photos.length,
    });

    if (!result.canceled && result.assets) {
      const newPhotos = result.assets.map(asset => asset.uri);
      onPhotosChange([...photos, ...newPhotos]);
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    onPhotosChange(newPhotos);
  };

  const renderPhoto = ({ item, index }: { item: string; index: number }) => (
    <View style={styles.photoContainer}>
      <Image source={{ uri: item }} style={styles.photo} />
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removePhoto(index)}
      >
        <Ionicons name="close-circle" size={20} color={COLORS.highlights} />
      </TouchableOpacity>
    </View>
  );

  const renderAddButton = () => (
    <TouchableOpacity style={styles.addButton} onPress={pickImage}>
      <Ionicons name="camera" size={24} color={COLORS.primary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fotos</Text>
      <Text style={styles.subtitle}>
        {photos.length}/{maxPhotos} fotos agregadas
      </Text>
      
      <View style={styles.content}>
        <FlatList
          data={[...photos, ...(photos.length < maxPhotos ? ['add'] : [])]}
          renderItem={({ item, index }) => 
            item === 'add' ? renderAddButton() : renderPhoto({ item, index })
          }
          keyExtractor={(item, index) => item === 'add' ? 'add-button' : `${item}-${index}`}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.photosList}
        />
      </View>
        <AppAlert
          visible={appAlertVisible}
          title={appAlertTitle}
          message={appAlertMessage}
          onClose={() => setAppAlertVisible(false)}
        />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  content: {
    minHeight: 100,
  },
  photosList: {
    paddingVertical: SPACING.sm,
  },
  photoContainer: {
    position: 'relative',
    marginRight: SPACING.sm,
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: COLORS.colorBackground,
  },
  removeButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: COLORS.mainBackground,
    borderRadius: 10,
  },
  addButton: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: COLORS.colorBackground,
    borderWidth: 2,
    borderColor: COLORS.primary + '40',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
});
