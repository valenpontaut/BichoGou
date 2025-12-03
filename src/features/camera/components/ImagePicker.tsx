import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../../styles/theme';
import { PixelFrame } from '../../../styles/PixelFrame';
import { useTheme } from '../../../features/pet/hooks/useTheme';
import AppAlert from '../../../shared/components/AppAlert';

interface ImagePickerProps {
  onImageSelected: (uri: string) => void;
  currentImage?: string;
  placeholder?: string;
}

export const ImagePickerComponent: React.FC<ImagePickerProps> = ({ 
  onImageSelected, 
  currentImage,
  placeholder = "Seleccionar imagen"
}) => {
  const [status, requestPermission] = ImagePicker.useCameraPermissions();
  const [imageLoading, setImageLoading] = useState(false);
  const [appAlertVisible, setAppAlertVisible] = useState(false);
  const [appAlertTitle, setAppAlertTitle] = useState('');
  const [appAlertMessage, setAppAlertMessage] = useState('');
  const [appAlertActions, setAppAlertActions] = useState<any[] | undefined>(undefined);

  const pickImage = async () => {
    // Si ya hay una imagen, permitir cambiar
    if (currentImage) {
      showImageOptions();
      return;
    }

    if (!status?.granted) {
      const permission = await requestPermission();
      if (!permission.granted) {
        setAppAlertTitle('Permisos');
        setAppAlertMessage('Necesitamos permiso para acceder a la cámara y galería');
        setAppAlertVisible(true);
        return;
      }
    }

    showImageOptions();
  };

  const showImageOptions = () => {
    setAppAlertTitle('Seleccionar imagen');
    setAppAlertMessage('¿Cómo quieres obtener la imagen?');
    setAppAlertActions([
      { text: 'Camara', onPress: () => openCamera()},
      { text: 'Galeria', onPress: () => openGallery()},
      { text: 'Cancelar', onPress: () => setAppAlertVisible(false) },
    ]);
    setAppAlertVisible(true);
  };

  const openCamera = async () => {
    try {
      // Verificar permisos antes de abrir la cámara
      if (!status?.granted) {
        const permission = await requestPermission();
        if (!permission.granted) {
          setAppAlertTitle('Permisos');
          setAppAlertMessage('Necesitamos permiso para usar la cámara');
          setAppAlertVisible(true);
          return;
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;
        setImageLoading(true);
        onImageSelected(imageUri);
      }
    } catch (error) {
      setAppAlertTitle('Error');
      setAppAlertMessage('No se pudo abrir la cámara');
      setAppAlertVisible(true);
      console.error('Camera error:', error);
    }
    
    // Elimino el cartel de alerta en este punto porque si lo hago antes se cierra el picker, si no lo hago queda abierto
    setAppAlertVisible(false);
    setAppAlertActions(undefined);
  };

  const openGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;
        setImageLoading(true);
        onImageSelected(imageUri);
      }
    } catch (error) {
      setAppAlertTitle('Error');
      setAppAlertMessage('No se pudo abrir la galería');
      setAppAlertVisible(true);
      console.error('Gallery error:', error);
    }
    
    // Elimino el cartel de alerta en este punto porque si lo hago antes se cierra el picker, si no lo hago queda abierto
    setAppAlertVisible(false);
    setAppAlertActions(undefined);
  };

  return (
    <>
    <PixelFrame
          theme={useTheme()} 
          background={true}
        >
      {currentImage ? (
        
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: currentImage }} 
            style={styles.image}
            onError={() => {
              setImageLoading(false);
            }}
            onLoad={() => {
              setImageLoading(false);
            }}
          />
          {imageLoading && (
            <View style={styles.loadingOverlay}>
              <Text style={styles.loadingText}>Cargando imagen...</Text>
            </View>
          )}
          {/* Overlay más transparente para APK */}
          <TouchableOpacity style={styles.overlay} onPress={pickImage}>
            <Ionicons name="camera" size={24} color={COLORS.mainBackground} />
            <Text style={styles.overlayText}>Cambiar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={styles.placeholder} onPress={pickImage}>
          <Ionicons name="camera" size={40} color={COLORS.text} />
          <Text style={styles.placeholderText}>{placeholder}</Text>
        </TouchableOpacity>
      )}
  </PixelFrame>
      <AppAlert
        visible={appAlertVisible}
        title={appAlertTitle}
        message={appAlertMessage}
        onClose={() => {
          setAppAlertVisible(false);
          setAppAlertActions(undefined);
        }}
        actions={appAlertActions}
      />
      </>
      );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.sm,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  overlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayText: {
    color: COLORS.mainBackground,
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.boldText,
    marginLeft: 4,
  },
  placeholder: {
    width: '100%',
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: COLORS.text,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    marginTop: SPACING.sm,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.mainBackground,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.boldText,
  },
});
