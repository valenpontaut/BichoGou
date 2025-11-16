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
  ActivityIndicator,
} from 'react-native';
import * as Location from 'expo-location';
import { ImagePickerComponent, CameraView } from '../features/camera/components';
import { LocationPickerModal } from '../shared/components/LocationPickerModal';
import { auth } from '../lib/firebase';
import { addExperience } from '../services/experiences';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';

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
      Alert.alert('Error', 'Por favor ingresa un título para la publicación');
      return;
    }

    if (!imageUri) {
      Alert.alert('Error', 'Por favor selecciona una imagen para la publicación');
      return;
    }

    if (selectedCategories.length === 0) {
      Alert.alert('Error', 'Seleccioná al menos una categoría');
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
      Alert.alert('Error', 'No se pudo crear la publicación. Intenta de nuevo.');
      setIsSubmitting(false);
    }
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
          <Text style={styles.title}>CREAR EXPERIENCIA</Text>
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

              <View style={{ marginTop: SPACING.md }}>
                <Text style={styles.inputLabel}>Categorías</Text>
                <View style={styles.categoriesRow}>
                  {['Gastronomía','Deporte','Entretenimiento','Social','Naturaleza'].map((c) => {
                    const active = selectedCategories.includes(c);
                    return (
                      <TouchableOpacity
                        key={c}
                        onPress={() => {
                          setSelectedCategories((prev) => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
                        }}
                        style={[styles.categoryChip, active && styles.categoryChipActive]}
                      >
                        <Text style={[styles.categoryText, active && styles.categoryTextActive]}>{c}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Selector de ubicación */}
              <View style={{ marginTop: SPACING.lg }}>
                <Text style={styles.inputLabel}>Ubicación</Text>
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

        {/* Picker de ubicación en mapa */}
        <LocationPickerModal
          visible={showLocationPicker}
          onCancel={() => setShowLocationPicker(false)}
          onConfirm={handleLocationPicked}
        />

        {(!title.trim() || !imageUri) && (
          <Text style={styles.warningText}>
            Debe completar foto y título para publicar
          </Text>
        )}

        <View style={styles.footer}>
          <TouchableOpacity onPress={handleClose} style={styles.cancelButton}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleCreatePost}
            style={[
              styles.publishButton,
              ((!title.trim() || !imageUri) || isSubmitting) && styles.publishButtonDisabled
            ]}
            disabled={!title.trim() || !imageUri || isSubmitting}
          >
            {isSubmitting ? (
              <View style={styles.publishLoadingRow}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={[styles.publishText, styles.publishTextDisabled, { marginLeft: SPACING.xs }]}>
                  Publicando...
                </Text>
              </View>
            ) : (
              <Text
                style={[
                  styles.publishText,
                  (!title.trim() || !imageUri) && styles.publishTextDisabled,
                ]}
              >
                Publicar
              </Text>
            )}
          </TouchableOpacity>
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.mainBackground,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.colorBackground,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.mainBackground,
  },
  cancelButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  cancelText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.primary,
  },
  title: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.titles,
    color: COLORS.mainText,
  },
  publishButton: {
    backgroundColor: COLORS.mainBackground,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
  },
  publishButtonDisabled: {
    backgroundColor: COLORS.mainBackground,
  },
  publishText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.primary,
  },
  publishTextDisabled: {
    color: COLORS.greyText,
  },
  publishLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.alert,
    marginBottom: SPACING.md,
    marginRight: 8,
    textAlign: 'right',
  },
  titleInput: {
    backgroundColor: COLORS.colorBackground,
    borderRadius: 12,
    padding: SPACING.md,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    borderWidth: 1,
    borderColor: COLORS.primary + '40',
    color: COLORS.mainText,
  },
  descriptionInput: {
    backgroundColor: COLORS.colorBackground,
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
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  categoryChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: COLORS.colorBackground,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  categoryTextActive: {
    color: COLORS.mainBackground,
  },
  locationButton: {
    marginTop: SPACING.sm,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: COLORS.colorBackground,
    borderWidth: 1,
    borderColor: COLORS.primary + '40',
  },
  locationButtonText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
});
