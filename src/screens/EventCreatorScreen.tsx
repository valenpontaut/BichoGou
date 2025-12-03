import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { ImagePickerComponent, CameraView } from '../features/camera/components';
import { auth } from '../lib/firebase';
import { addExperience } from '../services/experiences';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { PixelFrame } from '../styles/PixelFrame';
import { useTheme } from '../features/pet/hooks/useTheme';
import { PixelButton } from '../shared/components/PixelButton';
import * as Location from 'expo-location';
import { LocationPickerModal } from '../shared/components/LocationPickerModal';
import {CategoriesSelection} from '../shared/components/CategoriesSelection';
import AppAlert from '../shared/components/AppAlert';

interface Event {
  id: string;
  title: string;
  description: string;
  imageUri: string;
  startDate: Date;
  endDate: Date;
  timestamp: Date;
}

interface EventCreatorProps {
  onEventCreated: (event: Event) => void;
  visible: boolean;
  onClose: () => void;
}

export const EventCreatorScreen: React.FC<EventCreatorProps> = ({
  onEventCreated,
  visible,
  onClose
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string>('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(() => {
    const date = new Date();
    date.setHours(date.getHours() + 2); // Por defecto, 2 horas después
    return date;
  });
  const [pickerConfig, setPickerConfig] = useState<{
    visible: boolean;
    mode: 'date' | 'time';
    type: 'start' | 'end';
  }>({ visible: false, mode: 'date', type: 'start' });
  const [showCamera, setShowCamera] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (pickerConfig.visible) {
      // Pequeño delay para asegurar que el picker se haya renderizado
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [pickerConfig.visible, pickerConfig.mode, pickerConfig.type]);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; long: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [appAlertVisible, setAppAlertVisible] = useState(false);
  const [appAlertTitle, setAppAlertTitle] = useState('');
  const [appAlertMessage, setAppAlertMessage] = useState('');
  
  const handleImageSelected = (uri: string) => {
    setImageUri(uri);
  };

  const handlePhotoTaken = (uri: string) => {
    setImageUri(uri);
  };

  const handleLocationPicked = (coords: { lat: number; long: number }) => {
    setSelectedLocation(coords);
    setShowLocationPicker(false);
  };

  const onChange = (event: any, selectedDate?: Date) => {
    if (!selectedDate) return;
    
    const { type, mode } = pickerConfig;
    const currentDate = type === 'start' ? startDate : endDate;
    
    // Actualizar solo la parte correspondiente (fecha o hora)
    if (mode === 'date') {
      const newDate = new Date(selectedDate);
      newDate.setHours(currentDate.getHours());
      newDate.setMinutes(currentDate.getMinutes());
      
      if (type === 'start') {
        setStartDate(newDate);
        // Si la fecha de inicio es después de la de fin, actualizar la de fin
        if (newDate > endDate) {
          const newEndDate = new Date(newDate);
          newEndDate.setHours(endDate.getHours());
          newEndDate.setMinutes(endDate.getMinutes());
          setEndDate(newEndDate);
        }
      } else {
        setEndDate(newDate);
        // Si la fecha de fin es antes de la de inicio, actualizar la de inicio
        if (newDate < startDate) {
          const newStartDate = new Date(newDate);
          newStartDate.setHours(startDate.getHours());
          newStartDate.setMinutes(startDate.getMinutes());
          setStartDate(newStartDate);
        }
      }
    } else {
      // Modo tiempo
      const newDate = new Date(currentDate);
      newDate.setHours(selectedDate.getHours());
      newDate.setMinutes(selectedDate.getMinutes());
      
      if (type === 'start') {
        setStartDate(newDate);
        // Si la hora de inicio es después de la de fin, actualizar la de fin
        if (newDate > endDate) {
          const newEndDate = new Date(endDate);
          newEndDate.setHours(selectedDate.getHours());
          newEndDate.setMinutes(selectedDate.getMinutes());
          setEndDate(newEndDate);
        }
      } else {
        setEndDate(newDate);
        // Si la hora de fin es antes de la de inicio, actualizar la de inicio
        if (newDate < startDate) {
          const newStartDate = new Date(startDate);
          newStartDate.setHours(selectedDate.getHours());
          newStartDate.setMinutes(selectedDate.getMinutes());
          setStartDate(newStartDate);
        }
      }
    }
    
    // En Android, cerrar el picker después de seleccionar. En iOS, mantener abierto si es spinner
    if (Platform.OS === 'android') {
      setPickerConfig({ ...pickerConfig, visible: false });
    } else {
      setPickerConfig({ ...pickerConfig, visible: true });
    }
  };

  const showPicker = (type: 'start' | 'end', mode: 'date' | 'time') => {
    setPickerConfig({ visible: true, mode, type });
  };

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };
    return date.toLocaleDateString('es-ES', options);
  };

  const formatTime = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
    };
    return date.toLocaleTimeString('es-ES', options);
  };

  const handleCreateEvent = async () => {
    if (isSubmitting) {
      // Evitar múltiples envíos mientras ya se está procesando
      return;
    }
    if (!title.trim()) {
      setAppAlertTitle('Error');
      setAppAlertMessage('Por favor ingresa un título para la actividad');
      setAppAlertVisible(true);
      return;
    }

    if (!imageUri) {
      setAppAlertTitle('Error');
      setAppAlertMessage('Por favor selecciona una imagen para la actividad');
      setAppAlertVisible(true);
      return;
    }

    if (selectedCategories.length === 0) {
      setAppAlertTitle('Error');
      setAppAlertMessage('Seleccioná al menos una categoría');
      setAppAlertVisible(true);
      return;
    }

    // Validar que la fecha de fin sea después de la de inicio
    if (endDate <= startDate) {
      setAppAlertTitle('Error');
      setAppAlertMessage('La fecha y hora de fin debe ser posterior a la de inicio');
      setAppAlertVisible(true);
      return;
    }

    const newEvent: Event = {
      id: Date.now().toString(),
      title: title.trim(),
      description: description.trim(),
      imageUri,
      startDate: new Date(startDate), // Copia de la fecha/hora de inicio seleccionada
      endDate: new Date(endDate), // Copia de la fecha/hora de fin seleccionada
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
          title: newEvent.title,
          description: newEvent.description,
          categories: selectedCategories,
          userId: user.uid,
          startTime: newEvent.startDate.toISOString(),
          endTime: newEvent.endDate.toISOString(),
          type: {
            type: 'evento',
            dateRange: [newEvent.startDate.toISOString(), newEvent.endDate.toISOString()],
          },
          reviewsCount: 0,
          ...(selectedLocation
            ? {
                location: selectedLocation,
              }
            : {}),
        },
        newEvent.imageUri
      );
      console.log('EventCreator - addExperience returned id=', docRef, 'completionCode=', completionCode);
      onEventCreated(newEvent);

      // Limpiar formulario
      setTitle('');
      setDescription('');
      setSelectedCategories([]);
      setImageUri('');
      setSelectedLocation(null);
      setStartDate(new Date());
      const defaultEndDate = new Date();
      defaultEndDate.setHours(defaultEndDate.getHours() + 2);
      setEndDate(defaultEndDate);
      onClose();
    } catch (err: any) {
      console.error('Error creating event:', err);
      setAppAlertTitle('Error');
      setAppAlertMessage('No se pudo crear la actividad. Intenta de nuevo.');
      setAppAlertVisible(true);
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setImageUri('');
    setStartDate(new Date());
    const defaultEndDate = new Date();
    defaultEndDate.setHours(defaultEndDate.getHours() + 2);
    setEndDate(defaultEndDate);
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
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <View style={styles.placeholder} />
          <Text style={styles.title}>CREAR ACTIVIDAD</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <ScrollView 
          ref={scrollViewRef}
          style={styles.content} 
          showsVerticalScrollIndicator={false}
        >
          {/* Selector de imagen */}
          <ImagePickerComponent
            onImageSelected={handleImageSelected}
            currentImage={imageUri}
            placeholder="Agregar foto a la actividad"
          />

          {/* Campos de texto */}
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Título</Text>
              <PixelFrame theme={useTheme()} background={true}>
                <TextInput
                  style={styles.titleInput}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Nombre de la actividad"
                  placeholderTextColor={COLORS.text}
                  maxLength={100}
                />
              </PixelFrame>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Descripción</Text>
              <PixelFrame theme={useTheme()} background={true}>
                <TextInput
                  style={styles.descriptionInput}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Describe la actividad..."
                  placeholderTextColor={COLORS.text}
                  multiline
                  numberOfLines={4}
                  maxLength={500}
                  textAlignVertical="top"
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

            {/* Sección de Fechas */}
            <View style={styles.dateSection}>
              <Text style={styles.sectionTitle}>Fechas</Text>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Fecha de inicio</Text>
                <PixelFrame theme={useTheme()} background={true}>
                  <TouchableOpacity 
                    style={styles.dateButton} 
                    onPress={() => showPicker('start', 'date')}
                  >
                    <Ionicons name="calendar-outline" size={24} color={COLORS.text} />
                    <Text style={styles.dateButtonText}>{formatDate(startDate)}</Text>
                    <Ionicons name="chevron-forward" size={20} color={COLORS.text} />
                  </TouchableOpacity>
                </PixelFrame>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Fecha de fin</Text>
                <PixelFrame theme={useTheme()} background={true}>
                  <TouchableOpacity 
                    style={styles.dateButton} 
                    onPress={() => showPicker('end', 'date')}
                  >
                    <Ionicons name="calendar-outline" size={24} color={COLORS.text} />
                    <Text style={styles.dateButtonText}>{formatDate(endDate)}</Text>
                    <Ionicons name="chevron-forward" size={20} color={COLORS.text} />
                  </TouchableOpacity>
                </PixelFrame>
              </View>

              {/* Date Picker para Fechas */}
              {pickerConfig.visible && pickerConfig.mode === 'date' && (
                <View style={styles.pickerContainer}>
                  <DateTimePicker
                    testID="datePicker"
                    value={pickerConfig.type === 'start' ? startDate : endDate}
                    mode="date"
                    is24Hour={true}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onChange}
                    locale="es-ES"
                    minimumDate={pickerConfig.type === 'end' ? startDate : undefined}
                  />
                </View>
              )}
            </View>

            {/* Sección de Horas */}
            <View style={styles.dateSection}>
              <Text style={styles.sectionTitle}>Horas</Text>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Hora de inicio</Text>
                <PixelFrame theme={useTheme()} background={true}>
                  <TouchableOpacity 
                    style={styles.dateButton} 
                    onPress={() => showPicker('start', 'time')}
                  >
                    <Ionicons name="time-outline" size={24} color={COLORS.text} />
                    <Text style={styles.dateButtonText}>{formatTime(startDate)}</Text>
                    <Ionicons name="chevron-forward" size={20} color={COLORS.text} />
                  </TouchableOpacity>
                </PixelFrame>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Hora de fin</Text>
                <PixelFrame theme={useTheme()} background={true}>
                  <TouchableOpacity 
                    style={styles.dateButton} 
                    onPress={() => showPicker('end', 'time')}
                  >
                    <Ionicons name="time-outline" size={24} color={COLORS.text} />
                    <Text style={styles.dateButtonText}>{formatTime(endDate)}</Text>
                    <Ionicons name="chevron-forward" size={20} color={COLORS.text} />
                  </TouchableOpacity>
                </PixelFrame>
              </View>

              {/* Date Picker para Horas */}
              {pickerConfig.visible && pickerConfig.mode === 'time' && (
                <View style={styles.pickerContainer}>
                  <DateTimePicker
                    testID="timePicker"
                    value={pickerConfig.type === 'start' ? startDate : endDate}
                    mode="time"
                    is24Hour={true}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onChange}
                    locale="es-ES"
                  />
                </View>
              )}
            </View>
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
            onPress={handleCreateEvent}
            text={isSubmitting ? "Publicando..." : "PUBLICAR"}
            disabled={(!title.trim() || !imageUri) || isSubmitting}
            size={"m"}
          />

          {(!title.trim() || !imageUri) && (
              <Text style={styles.warningText}>
                Debe completar foto y título para publicar
              </Text>
            )}
          </View>

          <AppAlert
            visible={appAlertVisible}
            title={appAlertTitle}
            message={appAlertMessage}
            onClose={() => setAppAlertVisible(false)}
          />

        </KeyboardAvoidingView>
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
  placeholder: {
    width: 40,
  },
  title: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.titles,
    color: COLORS.mainText,
    marginTop: SPACING.xl,
  },
  footer: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    backgroundColor: COLORS.mainBackground,
    borderTopWidth: 1,
    borderTopColor: COLORS.colorBackground,
  },
  cancelButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  cancelText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  publishButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: 8,
  },
  publishButtonDisabled: {
    backgroundColor: COLORS.colorBackground,
    opacity: 0.5,
  },
  publishText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainBackground,
  },
  publishTextDisabled: {
    color: COLORS.text,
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
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    marginBottom: SPACING.sm,
    marginLeft: 4,
  },
  warningText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.alert,
    marginTop: SPACING.sm,
    textAlign: 'right',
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
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    paddingRight: SPACING.sm,
    paddingLeft: SPACING.sm,
    gap: SPACING.sm,
  },
  dateButtonText: {
    flex: 1,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText,
  },
  dateSection: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDark,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    marginBottom: SPACING.md,
  },
  pickerContainer: {
    marginTop: SPACING.sm,
    alignItems: 'center',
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
    padding: 10,
  },
  locationButtonText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
});
