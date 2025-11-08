import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, ImageSourcePropType } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../../styles/theme';
import { ExperienceDoc } from '../../../services/experiences';

const fallbackImage = require('../../../../images/cafecito-patio.jpeg');

type ExperienceMarkersProps = {
  experiences: ExperienceDoc[];
  onMarkerPress: (id: string) => void;
  onViewDetails: (id: string) => void;
};

const getMarkerColor = (experience: ExperienceDoc) => {
  return experience.type?.type === 'evento' ? COLORS.highlights : COLORS.primary;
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
      let previewSource: ImageSourcePropType = fallbackImage;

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
          onPress={() => onMarkerPress(experience.id)}
        >
          <View style={[styles.marker, { backgroundColor: markerColor }]}>
            <Ionicons
              name={isEvent ? 'calendar' : 'sparkles'}
              size={20}
              color="#fff"
            />
          </View>
          <Callout onPress={() => onViewDetails(experience.id)}>
            <View style={styles.calloutContainer}>
              <Image source={previewSource} style={styles.calloutPhoto} resizeMode="cover" />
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
                    console.log('Botón presionado para:', experience.id);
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
        </Marker>
      );
    })}
  </>
);

const styles = StyleSheet.create({
  marker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  calloutContainer: {
    width: 200,
    backgroundColor: COLORS.mainBackground,
    borderRadius: 12,
    overflow: 'hidden',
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
  },
  calloutImage: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.secondaryBackground,
  },
  calloutImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.writingBackground,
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


