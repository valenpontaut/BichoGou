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
import { auth } from '../../../lib/firebase';
import { addExperience } from '../../../services/experiences';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../../styles/theme';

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
          title: newPost.title,
          description: newPost.description,
          date: newPost.timestamp.toISOString(),
          userId: user.uid,
          reviewsCount: 0,
        }, newPost.imageUri);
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
                placeholderTextColor={COLORS.text}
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
                placeholderTextColor={COLORS.text}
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
    backgroundColor: COLORS.mainBackground,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.mainBackground,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primary + '40',
  },
  cancelButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  cancelText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.primary,
  },
  title: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
  },
  publishButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
  },
  publishButtonDisabled: {
    backgroundColor: COLORS.text,
  },
  publishText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.mainBackground,
  },
  publishTextDisabled: {
    color: COLORS.text,
  },
  content: {
    flex: 1,
    padding: SPACING.md,
  },
  form: {
    marginTop: SPACING.md,
  },
  inputContainer: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText,
    marginBottom: SPACING.sm,
    marginLeft: 4,
  },
  titleInput: {
    backgroundColor: COLORS.writingBackground,
    borderRadius: 12,
    padding: SPACING.md,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    borderWidth: 1,
    borderColor: COLORS.primary + '40',
    color: COLORS.mainText,
  },
  descriptionInput: {
    backgroundColor: COLORS.writingBackground,
    borderRadius: 12,
    padding: SPACING.md,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    minHeight: 120,
    borderWidth: 1,
    borderColor: COLORS.primary + '40',
    color: COLORS.mainText,
  },
  characterCount: {
    textAlign: 'right',
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
});
