import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import {Card, CardVariants} from './Card';

export interface ExperienceMiniCardProps {
  id: string;
  title: string;
  imageUri?: string | ImageSourcePropType;
  onPress?: (id: string) => void;
}

export const ExperienceMiniCard: React.FC<ExperienceMiniCardProps> = ({
  id,
  title,
  imageUri,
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

  return (
    <Card
      {...CardVariants.small}
      style={styles.card}
      onPress={() => onPress?.(id)}
      pressable={true}
    >
      <View style={styles.cardContainer} >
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
              <Ionicons name="image-outline" size={28} color={COLORS.text} />
            </View>
          )}
        </View>

        {/* Contenido a la derecha */}
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    opacity: 0.95,
    marginBottom: SPACING.sm,
  },
  cardContainer: {
    position: 'relative',
    flexDirection: 'row',
    height: 70,
  },
  imageContainer: {
    width: 70,
    height: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.secondaryBackground,
    borderRadius: 8,
  },
  content: {
    flex: 1,
    padding: SPACING.sm,
    justifyContent: 'center',
  },
  title: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    lineHeight: 18,
  }
});
