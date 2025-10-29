import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StarRating } from './StarRating';
import { PhotoPicker } from './PhotoPicker';
import { Review, createReviewWithPhotos } from '../../services/reviews';
import { auth } from '../../lib/firebase';
import { fetchExperienceById } from '../../services/experiences';

interface ReviewCreatorProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (reviewData: Review) => void;
  experienceId: string;
}

export const ReviewCreator: React.FC<ReviewCreatorProps> = ({
  visible,
  onClose,
  onSubmit,
  experienceId,
}) => {
  const [reviewData, setReviewData] = useState({
    rating: 0,
    comment: '',
    photos: [] as string[],
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (reviewData.rating === 0) {
      Alert.alert('Error', 'Por favor selecciona una calificación');
      return;
    }

    setSubmitting(true);

    try {
      // Simular envío de reseña
      const newReview: Review = {
        userId: auth.currentUser?.uid || 'anonymous',
        date: Date.now().toString(),
        rating: reviewData.rating,
        comment: reviewData.comment.trim(),
        photos: reviewData.photos,
      };

      // Submiteo la review completa
      await createReviewWithPhotos(experienceId, newReview);

      Alert.alert(
        '¡Reseña creada!',
        'Tu reseña ha sido agregada exitosamente',
        [
          {
            text: 'OK',
            onPress: () => {
              onSubmit(newReview);
              setReviewData({ rating: 0, comment: '', photos: [] });
              onClose();
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear la reseña. Inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setReviewData({ rating: 0, comment: '', photos: [] });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <KeyboardAvoidingView 
        style={styles.modalContainer} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.modalHeader}>
          <TouchableOpacity
            onPress={handleClose}
            style={styles.modalCloseButton}
          >
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
          <View style={styles.modalPlaceholder} />
          <View style={styles.modalPlaceholder} />
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          <View style={styles.modalHeaderContent}>
            <Text style={styles.modalHeaderTitle}>¿Cómo fue tu experiencia?</Text>
            <Text style={styles.modalHeaderSubtitle}>Tu opinión ayuda a otros usuarios</Text>
          </View>

          <View style={styles.modalSection}>
            <StarRating
              rating={reviewData.rating}
              onRatingChange={(rating) => setReviewData({ ...reviewData, rating })}
              size={40}
              color="#FFD700"
            />
          </View>

          <View style={styles.modalSection}>
            <TextInput
              style={[styles.modalTextInput, styles.modalCommentInput]}
              value={reviewData.comment}
              onChangeText={(text) => setReviewData({ ...reviewData, comment: text })}
              placeholder="¿Qué te pareció esta experiencia? Comparte detalles que puedan ayudar a otros..."
              multiline
              numberOfLines={4}
              maxLength={500}
            />
            <Text style={styles.modalCharacterCount}>{reviewData.comment.length}/500</Text>
          </View>

          <PhotoPicker
            photos={reviewData.photos}
            onPhotosChange={(photos) => setReviewData({ ...reviewData, photos })}
            maxPhotos={4}
          />
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity
            style={styles.modalCancelButton}
            onPress={handleClose}
            disabled={submitting}
          >
            <Text style={styles.modalCancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.modalSubmitButton,
              (submitting || reviewData.rating === 0) && styles.modalSubmitButtonDisabled
            ]}
            onPress={handleSubmit}
            disabled={submitting || reviewData.rating === 0}
          >
            <Text style={styles.modalSubmitButtonText}>
              {submitting ? "Creando..." : "Dejar reseña"}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: { flex: 1, backgroundColor: "#FFFFFF" },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalCloseButton: { padding: 8 },
  modalPlaceholder: { width: 40 },
  modalContent: { flex: 1, paddingHorizontal: 20 },
  modalHeaderContent: {
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 4,
  },
  modalHeaderTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalHeaderSubtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  modalSection: { marginBottom: 16 },
  modalTextInput: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  modalCommentInput: { height: 120, textAlignVertical: 'top' },
  modalCharacterCount: { fontSize: 12, color: '#999999', textAlign: 'right', marginTop: 4 },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
  },
  modalCancelButtonText: { fontSize: 16, fontWeight: '600', color: '#666666' },
  modalSubmitButton: {
    flex: 1,
    backgroundColor: '#2e67ff',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#2e67ff',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalSubmitButtonDisabled: { 
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  modalSubmitButtonText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
