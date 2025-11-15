import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import {Card, CardVariants} from './Card';

export interface ExperienceCardProps {
  id: string;
  title: string;
  description?: string;
  imageUri?: string | ImageSourcePropType;
  timestamp?: Date;
  userId?: string;
  onPress?: (id: string) => void;
  backgroundColor?: string;
  highlight?: string;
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
  highlight,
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
    <Card
      {...CardVariants.small}
      style={styles.card}
      backgroundColor={backgroundColor}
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
              <Ionicons name="image-outline" size={32} color={COLORS.text} />
            </View>
          )}
        </View>

        {/* Contenido a la derecha */}
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {renderHighlightedTitle(title, highlight)}
          </Text>
          <Text style={styles.description} numberOfLines={2}>
            {renderHighlightedText(truncateText(description ? description : '', 160), highlight)}
          </Text>
        </View>
      </View>
    </Card>
  );
};

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedTitle(title: string, query?: string | null) {
  if (!query) return title;
  const q = query.trim();
  if (!q) return title;
  const parts = title.split(new RegExp(`(${escapeRegExp(q)})`, 'ig'));
  return parts.map((part, idx) => {
    if (part.toLowerCase() === q.toLowerCase()) {
      return <Text key={idx} style={{ backgroundColor: COLORS.highlights, paddingHorizontal: 2 }}>{part}</Text>;
    }
    return <Text key={idx}>{part}</Text>;
  });
}

function renderHighlightedText(text: string, query?: string | null) {
  if (!query) return text;
  const q = query.trim();
  if (!q) return text;
  const parts = text.split(new RegExp(`(${escapeRegExp(q)})`, 'ig'));
  return parts.map((part, idx) => {
    if (part.toLowerCase() === q.toLowerCase()) {
      return <Text key={idx} style={{ backgroundColor: COLORS.highlights, paddingHorizontal: 2 }}>{part}</Text>;
    }
    return <Text key={idx}>{part}</Text>;
  });
}

const styles = StyleSheet.create({
  card: {
    opacity: 0.95,
    marginBottom: SPACING.md,
  },
  cardContainer: {
    position: 'relative',
    flexDirection: 'row',
    height: 120,
  },
  imageContainer: {
    width: 100,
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
