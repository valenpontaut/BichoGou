import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageSourcePropType } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import { PixelFrame } from '../../styles/PixelFrame';
import { useTheme } from '../../features/pet/hooks/useTheme';

export interface ExperienceCardProps {
  id: string;
  title: string;
  description?: string;
  imageUri?: string | ImageSourcePropType;
  timestamp?: Date;
  userId?: string;
  onPress?: (id: string) => void;
  backgroundColor?: string;
}

export const ExperienceCard: React.FC<ExperienceCardProps> = ({
  id,
  title,
  description,
  imageUri,
  timestamp,
  userId,
  onPress,
  backgroundColor,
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
    <PixelFrame theme={useTheme()} style={styles.frame}>
      <TouchableOpacity 
        onPress={() => onPress?.(id)}
        activeOpacity={0.7}
        style={styles.touchable}
      >
        <View style={styles.cardContainer}>
          {/* Imagen a la izquierda */}
          <View style={styles.imageContainer}>
            {imageUri ? (
              <Image
                source={typeof imageUri === 'string' ? imageUri : imageUri}
                style={styles.image}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={200}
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
              {truncateText(description ? description : '', 80)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </PixelFrame>
  );
};

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    position: 'relative',
    height: 120,
    marginBottom: SPACING.sm,
  },
  touchable: {
    width: '100%',
    height: '100%',
  },
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageContainer: {
    width: 110,
    height: '100%',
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
    padding: SPACING.sm,
    marginLeft: SPACING.sm,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.boldText,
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
