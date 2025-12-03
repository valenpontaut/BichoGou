import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { UserReview } from '../../services/reviews';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import { PixelFrame } from '../../styles/PixelFrame';
import { useTheme } from '../../features/pet/hooks/useTheme';

interface ReviewCardProps {
  review: UserReview;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const formatReviewDate = (iso?: string) => {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
};

export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  const goToPreviousPhoto = () => {
    if (selectedPhotoIndex !== null && review.photos && selectedPhotoIndex > 0) {
      setSelectedPhotoIndex(selectedPhotoIndex - 1);
    }
  };

  const goToNextPhoto = () => {
    if (selectedPhotoIndex !== null && review.photos && selectedPhotoIndex < review.photos.length - 1) {
      setSelectedPhotoIndex(selectedPhotoIndex + 1);
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= review.rating ? 'star' : 'star-outline'}
          size={18}
          color={COLORS.highlights}
        />
      );
    }
    return stars;
  };

  return (
    <PixelFrame theme={useTheme()}>
      <View style={styles.topRow}>
        <View style={styles.avatarContainer}>
          {review.userPic ? (
            <Image 
              source={review.userPic as any}
              style={styles.avatar}
              contentFit="cover"
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person-circle-outline" size={32} color={COLORS.mainText} />
            </View>
          )}
          <View style={styles.userMeta}>
            <Text style={styles.userName}>{review.userName}</Text>
            {review.date ? <Text style={styles.userDate}>{formatReviewDate(review.date)}</Text> : null}
          </View>
        </View>
        {/* Rating con estrellas */}
        <View style={styles.ratingRow}>
          {renderStars()}
        </View>
      </View>

      {/* Comentario */}
      {review.comment ? (
        <Text style={styles.comment}>{review.comment}</Text>
      ) : null}

      {/* Fotos en miniatura */}
      {review.photos && review.photos.length > 0 ? (
        <View style={styles.photosRow}>
          {review.photos.map((photo, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => setSelectedPhotoIndex(index)}
              activeOpacity={0.8}
            >
              <Image
                source={{ uri: photo }}
                style={styles.photoThumbnail}
                contentFit="cover"
              />
            </TouchableOpacity>
          ))}
        </View>
      ) : null}

      {/* Modal para ver foto en grande */}
      <Modal
        visible={selectedPhotoIndex !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedPhotoIndex(null)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalCloseArea}
            activeOpacity={1}
            onPress={() => setSelectedPhotoIndex(null)}
          >
            <View style={styles.modalContent}>
              {selectedPhotoIndex !== null && review.photos && (
                <Image
                  source={{ uri: review.photos[selectedPhotoIndex] }}
                  style={styles.photoLarge}
                  contentFit="contain"
                />
              )}
            </View>

            {/* Botón de cerrar */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedPhotoIndex(null)}
            >
              <Ionicons name="close" size={30} color={COLORS.mainBackground} />
            </TouchableOpacity>

            {/* Navegación entre fotos */}
            {review.photos && review.photos.length > 1 && selectedPhotoIndex !== null && (
              <>
                {/* Flecha izquierda */}
                {selectedPhotoIndex > 0 && (
                  <TouchableOpacity
                    style={[styles.navButton, styles.navButtonLeft]}
                    onPress={goToPreviousPhoto}
                  >
                    <Ionicons name="chevron-back" size={30} color={COLORS.mainBackground} />
                  </TouchableOpacity>
                )}

                {/* Flecha derecha */}
                {selectedPhotoIndex < review.photos.length - 1 && (
                  <TouchableOpacity
                    style={[styles.navButton, styles.navButtonRight]}
                    onPress={goToNextPhoto}
                  >
                    <Ionicons name="chevron-forward" size={30} color={COLORS.mainBackground} />
                  </TouchableOpacity>
                )}

                {/* Indicador de posición */}
                <View style={styles.photoCounter}>
                  <Text style={styles.photoCounterText}>
                    {selectedPhotoIndex + 1} / {review.photos.length}
                  </Text>
                </View>
              </>
            )}
          </TouchableOpacity>
        </View>
      </Modal>
    </PixelFrame>
  );
};

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.sm,
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
  },
  userMeta: {
    flexDirection: 'column',
    marginLeft: SPACING.sm,
  },
  userDate: {
    fontSize: FONT_SIZE.Regular3 * 0.8,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.greyText,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: SPACING.sm,
    gap: 2,
  },
  comment: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    lineHeight: 21,
    marginLeft: SPACING.md,
  },
  photosRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    padding: SPACING.sm,
  },
  photoThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoLarge: {
    width: '100%',
    height: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: SPACING.sm,
    zIndex: 10,
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: SPACING.sm,
    zIndex: 10,
  },
  navButtonLeft: {
    left: 20,
  },
  navButtonRight: {
    right: 20,
  },
  photoCounter: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: SPACING.md,
  },
  photoCounterText: {
    color: COLORS.mainBackground,
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.highlightedText,
  },
});
