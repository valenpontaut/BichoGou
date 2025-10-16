import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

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

  const pickImage = async () => {
    // Si ya hay una imagen, permitir cambiar
    if (currentImage) {
      showImageOptions();
      return;
    }

    if (!status?.granted) {
      const permission = await requestPermission();
      if (!permission.granted) {
        Alert.alert('Permisos', 'Necesitamos permiso para acceder a la cámara y galería');
        return;
      }
    }

    showImageOptions();
  };

  const showImageOptions = () => {
    Alert.alert(
      'Seleccionar imagen',
      '¿Cómo quieres obtener la imagen?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cámara',
          onPress: () => openCamera(),
        },
        {
          text: 'Galería',
          onPress: () => openGallery(),
        },
      ]
    );
  };

  const openCamera = async () => {
    try {
      // Verificar permisos antes de abrir la cámara
      if (!status?.granted) {
        const permission = await requestPermission();
        if (!permission.granted) {
          Alert.alert('Permisos', 'Necesitamos permiso para usar la cámara');
          return;
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      console.log('Camera result:', result); // Para debug

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;
        console.log('Image selected:', imageUri); // Para debug
        setImageLoading(true);
        onImageSelected(imageUri);
      } else {
        console.log('Camera cancelled or no image selected');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir la cámara');
      console.error('Camera error:', error);
    }
  };

  const openGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      console.log('Gallery result:', result); // Para debug

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;
        console.log('Image selected from gallery:', imageUri); // Para debug
        setImageLoading(true);
        onImageSelected(imageUri);
      } else {
        console.log('Gallery cancelled or no image selected');
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir la galería');
      console.error('Gallery error:', error);
    }
  };

  return (
    <TouchableOpacity style={styles.container} onPress={pickImage}>
      {currentImage ? (
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: currentImage }} 
            style={styles.image}
            onError={(error) => {
              console.log('Image load error:', error);
              setImageLoading(false);
              Alert.alert('Error', 'No se pudo cargar la imagen');
            }}
            onLoad={() => {
              console.log('Image loaded successfully:', currentImage);
              setImageLoading(false);
            }}
          />
          {imageLoading && (
            <View style={styles.loadingOverlay}>
              <Text style={styles.loadingText}>Cargando imagen...</Text>
            </View>
          )}
          <View style={styles.overlay}>
            <Ionicons name="camera" size={30} color="white" />
            <Text style={styles.overlayText}>Cambiar imagen</Text>
          </View>
        </View>
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="camera" size={40} color="#ccc" />
          <Text style={styles.placeholderText}>{placeholder}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
    borderRadius: 10,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 5,
  },
  placeholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  placeholderText: {
    color: '#666',
    fontSize: 16,
    marginTop: 10,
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
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
