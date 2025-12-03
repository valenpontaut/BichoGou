import React, { use, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ImagePickerComponent, CameraView } from '../features/camera/components';
import { LocationPickerModal } from '../shared/components/LocationPickerModal';
import { auth } from '../lib/firebase';
import { PixelButton } from '../shared/components/PixelButton';
import { addExperience } from '../services/experiences';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { PixelFrame } from '../styles/PixelFrame';
import { useTheme } from '../features/pet/hooks/useTheme';
import { CategoriesSelection } from '../shared';
import AppAlert from '../shared/components/AppAlert';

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

export const PostCreatorScreen: React.FC<PostCreatorProps> = ({
  onPostCreated,
  visible,
  onClose
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string>('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; long: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [appAlertVisible, setAppAlertVisible] = useState(false);
  const [appAlertTitle, setAppAlertTitle] = useState('');
  const [appAlertMessage, setAppAlertMessage] = useState('');
  
  const handleImageSelected = (uri: string) => {
    console.log('PostCreator - Image selected:', uri);
    setImageUri(uri);
  };

  const handlePhotoTaken = (uri: string) => {
    console.log('PostCreator - Photo taken:', uri);
    setImageUri(uri);
  };

  const handleLocationPicked = (coords: { lat: number; long: number }) => {
    setSelectedLocation(coords);
    setShowLocationPicker(false);
  };

  const handleCreatePost = async () => {
    if (isSubmitting) {
      // Evitar toques múltiples mientras ya se está enviando
      return;
    }
    if (!title.trim()) {
      setAppAlertTitle('Error');
      setAppAlertMessage('Por favor ingresa un título para la publicación');
      setAppAlertVisible(true);
      return;
    }

    if (!imageUri) {
      setAppAlertTitle('Error');
      setAppAlertMessage('Por favor selecciona una imagen para la publicación');
      setAppAlertVisible(true);
      return;
    }

    if (selectedCategories.length === 0) {
      setAppAlertTitle('Error');
      setAppAlertMessage('Seleccioná al menos una categoría');
      setAppAlertVisible(true);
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
      setAppAlertTitle('Error');
      setAppAlertMessage('Usuario no autenticado');
      setAppAlertVisible(true);
      return;
    }

    try {
      setIsSubmitting(true);
      const { id: docRef, completionCode } = await addExperience(
        {
          title: newPost.title,
          description: newPost.description,
          categories: selectedCategories,
          date: newPost.timestamp.toISOString(),
          userId: user.uid,
          reviewsCount: 0,
          // Guardamos ubicación solo si la pudimos obtener
          ...(selectedLocation
            ? {
                location: selectedLocation,
              }
            : {}),
        },
        newPost.imageUri
      );
      console.log('PostCreator - addExperience returned id=', docRef, 'completionCode=', completionCode);
      onPostCreated(newPost);

      // Limpiar formulario
      setTitle('');
      setDescription('');
      setSelectedCategories([]);
      setImageUri('');
      setSelectedLocation(null);
      onClose();
    } catch (err: any) {
      console.error('PostCreator - error creating post:', err);
      setAppAlertTitle('Error');
      setAppAlertMessage('No se pudo crear la publicación. Intenta de nuevo.');
      setAppAlertVisible(true);
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setImageUri('');
    setIsSubmitting(false);
    setSelectedCategories([]);
    setSelectedLocation(null);
    onClose();
  };

  const toggleCategories = (category: string) => {
        setSelectedCategories(prev => {
            if (prev.includes(category)) {
                return prev.filter(i => i !== category);
            } else {
                return [...prev, category];
            }
        });
    };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>EXPERIENCIA</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.mainText} />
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
              <Text style={styles.inputLabel}>Título</Text>
              <PixelFrame 
              theme={useTheme()}
              background={true}>
                <TextInput
                  style={styles.titleInput}
                  value={title}
                  onChangeText={setTitle}
                  maxLength={100}
                  placeholderTextColor={COLORS.text}
                />
              </PixelFrame>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Descripción</Text>
              <PixelFrame 
              theme={useTheme()}
              background={true}>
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
              </PixelFrame>
            </View>
            <Text style={styles.characterCount}>
              {description.length}/500 caracteres
            </Text>

            <View style={{ marginTop: SPACING.md }}>
              <Text style={styles.inputLabel}>Categorías</Text>
              <CategoriesSelection
                selectedInterests={selectedCategories}
                onToggleInterest={toggleCategories}
              />
            </View>

            {/* Selector de ubicación */}
            <View style={{ marginTop: SPACING.lg }}>
              <Text style={styles.inputLabel}>Ubicación</Text>
              <PixelFrame 
                theme={useTheme()}
                background={true}>
                <TouchableOpacity
                  style={styles.locationButton}
                  onPress={() => setShowLocationPicker(true)}
                >
                  <Text style={styles.locationButtonText}>
                    {selectedLocation
                      ? 'Ubicación seleccionada'
                      : 'Elegir ubicación en el mapa (opcional)'}
                  </Text>
                </TouchableOpacity>
              </PixelFrame>
            </View>
            <View style={{ height: SPACING.xl }} />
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

        {/* Picker de ubicación en mapa */}
        <LocationPickerModal
          visible={showLocationPicker}
          onCancel={() => setShowLocationPicker(false)}
          onConfirm={handleLocationPicked}
        />

        <View style={styles.footer}>
          <PixelButton
            theme={useTheme()}
            text={isSubmitting ? "Publicando..." : "PUBLICAR"}
            onPress={handleCreatePost}
            disabled={((!title.trim() || !imageUri) || isSubmitting)}
            size={"m"}
          />
          <AppAlert
            visible={appAlertVisible}
            title={appAlertTitle}
            message={appAlertMessage}
            onClose={() => setAppAlertVisible(false)}
          />
          {(!title.trim() || !imageUri) && (
            <Text style={styles.warningText}>
              Debe completar foto y título para publicar
            </Text>
          )}
        </View>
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
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
    paddingTop: SPACING.md,
    backgroundColor: COLORS.mainBackground,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.colorBackground,
  },
  closeButton: {
    padding: SPACING.md * 0.75,
    backgroundColor: COLORS.shadow,
    borderRadius: 20,
    margin: SPACING.md,
    marginTop: 30,
  },
  footer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.mainBackground,
  },
  title: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.titles,
    color: COLORS.mainText,
    marginTop: SPACING.xl,
    paddingRight: 10,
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
  warningText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.alert,
    marginTop: SPACING.sm,
    marginLeft: 8,
    textAlign: 'left',
  },
  titleInput: {
    padding: SPACING.md,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText,
  },
  descriptionInput: {
    padding: SPACING.md,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    minHeight: 120,
    color: COLORS.mainText,
  },
  characterCount: {
    textAlign: 'right',
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  locationButton: {
    padding: 10,
  },
  locationButtonText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
});
