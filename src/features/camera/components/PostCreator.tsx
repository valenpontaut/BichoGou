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
import { auth } from '../../../../FirebaseConfig';
import { addExperience } from '../../../services/experiences';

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

    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Error', 'Usuario no autenticado');
      return;
    }

    // Intentar crear la experiencia en Firestore y esperar el resultado
    (async () => {
      try {
        const docRef = await addExperience({
          id: newPost.id,
          title: newPost.title,
          description: newPost.description,
          date: newPost.timestamp.toISOString(),
          userId: user.uid
        });
        console.log('PostCreator - addExperience returned:', docRef);
        onPostCreated(newPost);

        // Limpiar formulario
        setTitle('');
        setDescription('');
        setImageUri('');
        onClose();
      } catch (err: any) {
        console.error('PostCreator - error creating post:', err);
        Alert.alert('Error', 'No se pudo crear la publicación. Intenta de nuevo.');
      }
    })();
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
            placeholder="Agregar foto a la publicación"
          />


          {/* Campos de texto */}
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Título de la publicación</Text>
              <TextInput
                style={styles.titleInput}
                value={title}
                onChangeText={setTitle}
                maxLength={100}
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Descripción</Text>
              <TextInput
                style={styles.descriptionInput}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                maxLength={500}
                textAlignVertical="top"
                placeholderTextColor="#999"
              />
            </View>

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
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginLeft: 4,
  },
  titleInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    color: '#333',
  },
  descriptionInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    color: '#333',
  },
  characterCount: {
    textAlign: 'right',
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
});
