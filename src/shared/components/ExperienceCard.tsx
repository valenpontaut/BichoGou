import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface ExperienceCardProps {
  id: string;
  title: string;
  description: string;
  imageUri?: string | ImageSourcePropType;
  timestamp: Date;
  userId?: string;
  onPress?: (id: string) => void;
}

export const ExperienceCard: React.FC<ExperienceCardProps> = ({
  id,
  title,
  description,
  imageUri,
  timestamp,
  userId,
  onPress,
}) => {
  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('es-ES', options);
  };

  const truncateText = (text: string, maxLength: number = 120) => {
    // if (text.length <= maxLength) return text;
    return text;
    //return text.substring(0, maxLength).trim() + '...';
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress?.(id)}
      activeOpacity={0.7}
    >
      {/* Imagen a la izquierda */}
      <View style={styles.imageContainer}>
        {imageUri ? (
          <Image
            source={typeof imageUri === 'string' ? { uri: imageUri } : imageUri}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons name="image-outline" size={32} color="#ccc" />
          </View>
        )}
      </View>

      {/* Contenido a la derecha */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {truncateText(description, 80)}
        </Text>
        {userId && (
          <Text style={styles.recommendedBy}>
            recomendado por: {userId}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  imageContainer: {
    width: 100,
    height: 100,
    backgroundColor: '#f0f0f0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
    marginBottom: 4,
    lineHeight: 20,
  },
  description: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 8,
    flex: 1,
  },
  recommendedBy: {
    fontSize: 11,
    color: '#999',
    textAlign: 'right',
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginLeft: 2,
  },
});
