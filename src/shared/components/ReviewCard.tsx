import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ReviewDoc } from '../../services/reviews';

interface ReviewCardProps {
  review: ReviewDoc;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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
          color="#FFD700"
        />
      );
    }
    return stars;
  };

  return (
    <View style={styles.card}>
      {/* Rating con estrellas */}
      <View style={styles.ratingRow}>
        {renderStars()}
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
                resizeMode="cover"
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
                  resizeMode="contain"
                />
              )}
            </View>

            {/* Botón de cerrar */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedPhotoIndex(null)}
            >
              <Ionicons name="close" size={30} color="#fff" />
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
                    <Ionicons name="chevron-back" size={30} color="#fff" />
                  </TouchableOpacity>
                )}

                {/* Flecha derecha */}
                {selectedPhotoIndex < review.photos.length - 1 && (
                  <TouchableOpacity
                    style={[styles.navButton, styles.navButtonRight]}
                    onPress={goToNextPhoto}
                  >
                    <Ionicons name="chevron-forward" size={30} color="#fff" />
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
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 2,
  },
  comment: {
    fontSize: 15,
    color: '#333',
    lineHeight: 21,
    marginBottom: 12,
  },
  photosRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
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
    padding: 8,
    zIndex: 10,
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 8,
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
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  photoCounterText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
