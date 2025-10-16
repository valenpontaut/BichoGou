import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
  Image,
} from 'react-native';
import { ImagePickerComponent, CameraView } from './index';

interface Post {
  id: string;
  title: string;
  description: string;
  imageUri: string;
  timestamp: Date;
}

interface PostCreatorProps {
  onPostCreated: (post: Post) => void;
  visible: boolean;
  onClose: () => void;
}

export const PostCreator: React.FC<PostCreatorProps> = ({ 
  onPostCreated, 
  visible, 
  onClose 
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string>('');
  const [showCamera, setShowCamera] = useState(false);

  const handleImageSelected = (uri: string) => {
    console.log('PostCreator - Image selected:', uri);
    setImageUri(uri);
  };

  const handlePhotoTaken = (uri: string) => {
    console.log('PostCreator - Photo taken:', uri);
    setImageUri(uri);
  };

  const handleCreatePost = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Por favor ingresa un título para la publicación');
      return;
    }

    if (!imageUri) {
      Alert.alert('Error', 'Por favor selecciona una imagen para la publicación');
      return;
    }

    const newPost: Post = {
      id: Date.now().toString(),
      title: title.trim(),
      description: description.trim(),
      imageUri,
      timestamp: new Date(),
    };

    onPostCreated(newPost);
    
    // Limpiar formulario
    setTitle('');
    setDescription('');
    setImageUri('');
    onClose();
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setImageUri('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Nueva Publicación</Text>
          <TouchableOpacity 
            onPress={handleCreatePost} 
            style={[
              styles.publishButton, 
              (!title.trim() || !imageUri) && styles.publishButtonDisabled
            ]}
            disabled={!title.trim() || !imageUri}
          >
            <Text style={[
              styles.publishText,
              (!title.trim() || !imageUri) && styles.publishTextDisabled
            ]}>
              Publicar
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Selector de imagen */}
          <ImagePickerComponent
            onImageSelected={handleImageSelected}
            currentImage={imageUri}
            placeholder="Agregar foto de mascota"
          />

          {/* Vista previa de la imagen seleccionada */}
          {imageUri && (
            <View style={styles.imagePreviewContainer}>
              <Text style={styles.imagePreviewTitle}>Vista previa:</Text>
              <Image 
                source={{ uri: imageUri }} 
                style={styles.imagePreview}
                onError={(error) => {
                  console.log('PostCreator - Image preview error:', error);
                }}
                onLoad={() => {
                  console.log('PostCreator - Image preview loaded:', imageUri);
                }}
              />
            </View>
          )}

          {/* Campos de texto */}
          <View style={styles.form}>
            <TextInput
              style={styles.titleInput}
              placeholder="Título de la publicación..."
              value={title}
              onChangeText={setTitle}
              maxLength={100}
            />

            <TextInput
              style={styles.descriptionInput}
              placeholder="Describe a tu mascota, cuenta su historia, o comparte algo especial..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              maxLength={500}
              textAlignVertical="top"
            />

            <Text style={styles.characterCount}>
              {description.length}/500 caracteres
            </Text>
          </View>
        </ScrollView>

        {/* Modal de cámara */}
        <Modal
          visible={showCamera}
          animationType="slide"
          presentationStyle="fullScreen"
        >
          <CameraView
            onPhotoTaken={handlePhotoTaken}
            onClose={() => setShowCamera(false)}
          />
        </Modal>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e5e9',
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelText: {
    fontSize: 16,
    color: '#007AFF',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  publishButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  publishButtonDisabled: {
    backgroundColor: '#ccc',
  },
  publishText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  publishTextDisabled: {
    color: '#666',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  form: {
    marginTop: 16,
  },
  titleInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e1e5e9',
  },
  descriptionInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#e1e5e9',
  },
  characterCount: {
    textAlign: 'right',
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  imagePreviewContainer: {
    marginTop: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e1e5e9',
  },
  imagePreviewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
  },
});
