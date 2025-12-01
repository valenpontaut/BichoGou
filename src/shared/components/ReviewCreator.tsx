import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StarRating } from './StarRating';
import { PhotoPicker } from './PhotoPicker';
import AppAlert from './AppAlert';
import { Review, createReviewWithPhotos } from '../../services/reviews';
import { auth } from '../../lib/firebase';
import { fetchExperienceById } from '../../services/experiences';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';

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
  const [appAlertVisible, setAppAlertVisible] = useState(false);
  const [appAlertTitle, setAppAlertTitle] = useState('');
  const [appAlertMessage, setAppAlertMessage] = useState('');
  const [appAlertActions, setAppAlertActions] = useState<any[] | undefined>(undefined);

  const handleSubmit = async () => {
    if (reviewData.rating === 0) {
      setAppAlertTitle('Error');
      setAppAlertMessage('Por favor selecciona una calificación');
      setAppAlertVisible(true);
      return;
    }

    setSubmitting(true);

    try {
      // Simular envío de reseña
      const newReview: Review = {
        userId: auth.currentUser?.uid || 'anonymous',
        date: new Date().toISOString(),
        rating: reviewData.rating,
        comment: reviewData.comment.trim(),
        photos: reviewData.photos,
      };

      // Submiteo la review completa
      await createReviewWithPhotos(experienceId, newReview);

      setAppAlertTitle('¡Reseña creada!');
      setAppAlertMessage('Tu reseña ha sido agregada exitosamente');
      setAppAlertActions([
        {
          text: 'OK',
          onPress: () => {
            onSubmit(newReview);
            setReviewData({ rating: 0, comment: '', photos: [] });
            onClose();
          },
        },
      ]);
      setAppAlertVisible(true);
    } catch (error) {
      setAppAlertTitle('Error');
      setAppAlertMessage('No se pudo crear la reseña. Inténtalo de nuevo.');
      setAppAlertVisible(true);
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
            <Ionicons name="close" size={24} color={COLORS.text} />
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
              color={COLORS.highlights}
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
  modalContainer: { flex: 1, backgroundColor: COLORS.mainBackground },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalCloseButton: { padding: SPACING.sm },
  modalPlaceholder: { width: 40 },
  modalContent: { flex: 1, paddingHorizontal: SPACING.md },
  modalHeaderContent: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    marginBottom: 4,
  },
  modalHeaderTitle: {
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.mainText,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  modalHeaderSubtitle: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    textAlign: 'center',
  },
  modalSection: { marginBottom: SPACING.md },
  modalTextInput: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    backgroundColor: COLORS.colorBackground,
    color: COLORS.mainText,
  },
  modalCommentInput: { height: 120, textAlignVertical: 'top' },
  modalCharacterCount: { 
    fontSize: FONT_SIZE.Regular3, 
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text, 
    textAlign: 'right', 
    marginTop: 4 
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    paddingBottom: SPACING.xxl,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    gap: SPACING.sm,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.mainBackground,
  },
  modalCancelButtonText: { 
    fontSize: FONT_SIZE.Regular2, 
    fontFamily: FONT_FAMILY.boldText, 
    color: COLORS.text 
  },
  modalSubmitButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalSubmitButtonDisabled: { 
    backgroundColor: COLORS.text,
    shadowOpacity: 0,
    elevation: 0,
  },
  modalSubmitButtonText: { 
    fontSize: FONT_SIZE.Regular2, 
    fontFamily: FONT_FAMILY.boldText, 
    color: COLORS.mainBackground 
  },
});
