import React, { useState, useEffect, useMemo } from 'react';
import { View, StyleSheet, Text, Image } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { Platform } from 'react-native';
import * as Location from 'expo-location';
import type { ExperienceDoc } from '../services/experiences';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import GridBackground from '../shared/components/gridBackgraound';
import { ExperienceDetails } from '../shared/components/ExperienceDetails';
import { usePet } from '../features/pet/context/PetContext';
import { MapEmptyState } from '../features/map/components/MapEmptyState';
import { ExperienceMarkers } from '../features/map/components/ExperienceMarkers';
import { MapHeader } from '../features/map/components/MapHeader';
import { PetMarker } from '../features/map/components/PetMarker';
import { useExperiences } from '../hooks/useExperiences';
import {
  hasValidLocation,
  normalizeLocation,
  zoomToExperiences,
  zoomToUser,
} from './MapScreen.helpers';

const loadingGif = require('../../assets/loaders/paw.gif');

export const MapScreen: React.FC = () => {
  const { pet } = usePet();
  const mapRef = React.useRef<MapView>(null);
  const { experiences, loading: experiencesLoading } = useExperiences();
  const [selectedExperienceId, setSelectedExperienceId] = useState<string | null>(null);
  const [showExperienceDetails, setShowExperienceDetails] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [hasZoomedToUser, setHasZoomedToUser] = useState(false);
  const [region, setRegion] = useState<Region>({
    latitude: -34.6037, // Buenos Aires por defecto
    longitude: -58.3816,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  });

  const experiencesWithLocation = useMemo(() => {
    if (experiences.length === 0) {
      return [] as ExperienceDoc[];
    }

    return experiences
      .filter(hasValidLocation)
      .map(normalizeLocation);
  }, [experiences]);

  useEffect(() => {
    requestUserLocation();
  }, []);

  // Ajustar zoom cuando se obtiene la ubicación del usuario
  useEffect(() => {
    if (!userLocation || hasZoomedToUser) {
      return;
    }

    console.log('📍 Haciendo zoom a ubicación del usuario:', userLocation);
    const { region: userRegion, cancelAnimation } = zoomToUser(mapRef, userLocation, {
      onSuccess: () => console.log('✅ Animando mapa a ubicación del usuario'),
      onTimeout: () => console.warn('⚠️ No se pudo animar el mapa a la ubicación del usuario a tiempo'),
    });

    setHasZoomedToUser(true);
    setRegion(userRegion);

    return cancelAnimation;
  }, [userLocation, hasZoomedToUser]);

  // Ajustar zoom a experiencias SOLO si NO hay ubicación del usuario
  useEffect(() => {
    const shouldSkipExperiencesZoom =
      experiencesWithLocation.length === 0 ||
      !!userLocation ||
      hasZoomedToUser ||
      experiencesLoading;

    if (shouldSkipExperiencesZoom) {
      return;
    }

    console.log('🗺️ Ajustando zoom a todas las experiencias (no hay ubicación del usuario)');
    const { region: experiencesRegion, cancelAnimation } = zoomToExperiences(mapRef, experiencesWithLocation, {
      onSuccess: () => console.log('✅ Animando mapa para mostrar experiencias'),
      onTimeout: () => console.warn('⚠️ No se pudo animar el mapa para mostrar experiencias a tiempo'),
    });

    if (!experiencesRegion) {
      return;
    }

    setRegion(experiencesRegion);

    return cancelAnimation;
  }, [experiencesWithLocation, userLocation, hasZoomedToUser, experiencesLoading]);

  const requestUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permiso de ubicación denegado');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const userLoc = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      console.log('Ubicación del usuario obtenida:', userLoc);
      setUserLocation(userLoc);
      // El zoom se ajustará automáticamente en el useEffect que escucha userLocation
    } catch (error) {
      console.log('Error al obtener ubicación:', error);
    }
  };

  // Función para obtener la imagen de la mascota
  const getPetImage = (): ImageSourcePropType | null => {
    if (!pet?.type) return null;

    const petImages: Record<string, ImageSourcePropType> = {
      bear: require('../../assets/osito/default_1.png'),
      fox: require('../../assets/zorrito/default_1.png'),
      frog: require('../../assets/sapito/default_1.png'),
    };

    return petImages[pet.type] ?? null;
  };

  const handleMarkerPress = (experienceId: string) => {
    setSelectedExperienceId(experienceId);
  };

  const handleViewDetails = (experienceId: string) => {
    console.log('handleViewDetails llamado con ID:', experienceId);
    setSelectedExperienceId(experienceId);
    setShowExperienceDetails(true);
    console.log('showExperienceDetails debería ser true ahora');
  };

  const handleCloseDetails = () => {
    console.log('Cerrando detalles');
    setShowExperienceDetails(false);
    setSelectedExperienceId(null);
  };

  if (experiencesLoading) {
    return (
      <GridBackground>
        <View style={styles.loadingContainer}>
          <Image source={loadingGif} style={styles.loadingGif} />
          <Text style={styles.loadingText}>Cargando mapa...</Text>
        </View>
      </GridBackground>
    );
  }

  const totalLocations = experiencesWithLocation.length;
  const petImage = getPetImage();

  return (
    <GridBackground>
      <View style={styles.container}>
        <MapHeader totalLocations={totalLocations} />

        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            style={styles.map}
            initialRegion={region}
            region={region}
            showsUserLocation={false}
            showsMyLocationButton={false}
            toolbarEnabled={true}
            mapType="standard"
            onRegionChangeComplete={setRegion}
          >
            <PetMarker
              pet={pet}
              petImage={petImage}
              userLocation={userLocation}
            />

            <ExperienceMarkers
              experiences={experiencesWithLocation}
              onMarkerPress={handleMarkerPress}
              onViewDetails={handleViewDetails}
            />
          </MapView>
        </View>

        <MapEmptyState
          visible={totalLocations === 0}
          totalExperiences={experiences.length}
        />
      </View>

      {showExperienceDetails && selectedExperienceId && (
        <ExperienceDetails
          id={selectedExperienceId}
          visible={showExperienceDetails}
          onBack={handleCloseDetails}
        />
      )}
    </GridBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
    margin: SPACING.md,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.secondaryBackground,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  loadingGif: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },
});

