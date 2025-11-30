import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, ImageSourcePropType, Platform } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../../styles/theme';
import { ExperienceDoc } from '../../../services/experiences';

const CATEGORY_ICONS: Record<string, ImageSourcePropType> = {
  gastronomia: require('../../../../assets/achievements/gastro-bronce.png'),
  entretenimiento: require('../../../../assets/achievements/entre-bronce.png'),
  social: require('../../../../assets/achievements/social-bronce.png'),
  deporte: require('../../../../assets/achievements/depo-gold.png'),
  naturaleza: require('../../../../assets/achievements/naturaleza-bronce.png'),
};

type ExperienceMarkersProps = {
  experiences: ExperienceDoc[];
  onMarkerPress: (id: string) => void;
  onViewDetails: (id: string) => void;
};

const getMarkerColor = (experience: ExperienceDoc) => {
  return experience.type?.type === 'evento' ? COLORS.highlights : COLORS.primary;
};

const getCategoryIcon = (experience: ExperienceDoc): ImageSourcePropType | null => {
  const categories = Array.isArray(experience.categories) ? experience.categories : [];
  if (!categories.length) return null;

  const firstRaw = categories[0];
  if (!firstRaw) return null;

  const lower = firstRaw.toLowerCase();
  if (lower.includes('gastro')) return CATEGORY_ICONS['gastronomia'];
  if (lower.includes('entre')) return CATEGORY_ICONS['entretenimiento'];
  if (lower.includes('social')) return CATEGORY_ICONS['social'];
  if (lower.includes('deport')) return CATEGORY_ICONS['deporte'];
  if (lower.includes('natur')) return CATEGORY_ICONS['naturaleza'];

  return null;
};

export const ExperienceMarkers: React.FC<ExperienceMarkersProps> = ({
  experiences,
  onMarkerPress,
  onViewDetails,
}) => (
  <>
    {experiences.map((experience) => {
      const isEvent = experience.type?.type === 'evento';
      const markerColor = getMarkerColor(experience);
      const lat = experience.location?.lat ?? 0;
      const long = experience.location?.long ?? 0;
      const categoryIcon = getCategoryIcon(experience);
      let previewSource: ImageSourcePropType | undefined;

      if (experience.thumbnailUrl) {
        previewSource = { uri: experience.thumbnailUrl };
      } else if (Array.isArray(experience.photos) && experience.photos.length > 0 && experience.photos[0]) {
        previewSource = { uri: experience.photos[0] };
      }

      return (
        <Marker
          key={experience.id}
          coordinate={{
            latitude: lat,
            longitude: long,
          }}
          onPress={() => {
            if (Platform.OS === 'android') {
              // Android: mostrar detalles directamente
              onViewDetails(experience.id);
            } else {
              // iOS: el Callout se mostrará automáticamente
              onMarkerPress(experience.id);
            }
          }}
        >
          <View style={[styles.marker, { backgroundColor: markerColor }]}>
            {categoryIcon ? (
              <Image source={categoryIcon} style={styles.markerIconImage} resizeMode="contain" />
            ) : (
              <Ionicons
                name={isEvent ? 'calendar' : 'sparkles'}
                size={Platform.OS === 'ios' ? 20 : 22}
                color="#fff"
              />
            )}
          </View>
          {Platform.OS === 'ios' && (
            <Callout tooltip={false}>
              <View style={styles.calloutContainer}>
                {previewSource ? (
                  <Image source={previewSource} style={styles.calloutPhoto} resizeMode="cover" />
                ) : (
                  <View style={styles.calloutImagePlaceholder}>
                    <Ionicons name="image-outline" size={32} color={COLORS.greyText} />
                  </View>
                )}
                <View style={styles.calloutContent}>
                  <Text style={styles.calloutTitle} numberOfLines={2}>
                    {experience.title}
                  </Text>
                  {experience.location?.name && (
                    <Text style={styles.calloutLocation} numberOfLines={1}>
                      <Ionicons name="location-outline" size={12} color={COLORS.greyText} />
                      {' '}
                      {experience.location.name}
                    </Text>
                  )}
                  <TouchableOpacity
                    style={styles.calloutButton}
                    onPress={(event) => {
                      event.stopPropagation();
                      onViewDetails(experience.id);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.calloutButtonText}>Ver detalles</Text>
                    <Ionicons name="chevron-forward" size={16} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            </Callout>
          )}
        </Marker>
      );
    })}
  </>
);

const styles = StyleSheet.create({
  marker: {
    width: Platform.OS === 'ios' ? 38 : 30,
    height: Platform.OS === 'ios' ? 38 : 30,
    borderRadius: Platform.OS === 'ios' ? 20 : 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: Platform.OS === 'ios' ? 0.3 : 0.25,
    shadowRadius: Platform.OS === 'ios' ? 3 : 4,
    elevation: Platform.OS === 'ios' ? 5 : 6,
    ...(Platform.OS !== 'ios' && { overflow: 'visible' }),
  },
  markerIconImage: {
    width: Platform.OS === 'ios' ? 26 : 28,
    height: Platform.OS === 'ios' ? 26 : 28,
  },
  calloutContainer: {
    width: 200,
    backgroundColor: COLORS.mainBackground,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  calloutPhoto: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.colorBackground,
  },
  calloutImagePlaceholder: {
    width: '100%',
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.colorBackground,
  },
  calloutContent: {
    padding: SPACING.sm,
  },
  calloutTitle: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    marginBottom: SPACING.sm / 2,
  },
  calloutLocation: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.greyText,
    marginBottom: SPACING.sm,
  },
  calloutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm / 2,
    paddingHorizontal: SPACING.sm,
    borderRadius: 8,
    gap: SPACING.sm / 2,
  },
  calloutButtonText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.boldText,
    color: '#fff',
  },
});


