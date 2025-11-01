import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';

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
            <Ionicons name="image-outline" size={32} color={COLORS.text} />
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
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.mainBackground,
    borderRadius: 12,
    marginBottom: SPACING.md,
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  imageContainer: {
    width: 100,
    height: 100,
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
  },
  content: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.mainText,
    marginBottom: 4,
    lineHeight: 20,
  },
  description: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    lineHeight: 18,
    marginBottom: SPACING.sm,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  date: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginLeft: 2,
  },
});
