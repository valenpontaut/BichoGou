import React, { useMemo, useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ImageSourcePropType } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import type { ExperienceDoc } from '../services/experiences';
import { ExperienceCardProps, ExperiencesList, LittlePixelButton, CreateOptionMenu } from '../shared/components';
import { ExperienceDetails } from '../shared/components/ExperienceDetails';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { PostCreatorScreen } from './PostCreatorScreen';
import { EventCreatorScreen } from './EventCreatorScreen';
import GridBackground from '../shared/components/gridBackgraound';
import { useExperiences } from '../hooks/useExperiences';
import { useTheme } from '../features/pet/hooks/useTheme';
import { usePet } from '../features/pet/context/PetContext';
import { MapEmptyState } from '../features/map/components/MapEmptyState';
import { ExperienceMarkers } from '../features/map/components/ExperienceMarkers';
import { MapHeader } from '../features/map/components/MapHeader';
import { PetMarker } from '../features/map/components/PetMarker';
import {
  hasValidLocation,
  normalizeLocation,
  zoomToExperiences,
  zoomToUser,
} from './MapScreen.helpers';

type Props = {
  onOpenDetails?: (id: string) => void;
};

const mapExperienceToCard = (experience: ExperienceDoc): ExperienceCardProps => ({
  id: experience.id,
  title: experience.title,
  description: experience.description,
  imageUri: experience.thumbnailUrl ? experience.thumbnailUrl : require('../../images/cafecito-patio.jpeg'),
  userId: experience.userId,
});

interface Post {
  id: string;
  title: string;
  description: string;
  imageUri: string;
}

const loadingGif = require('../../assets/loaders/paw.gif');

export const ExperiencesScreen: React.FC<Props> = ({ onOpenDetails }) => {
  const { experiences, loading, refresh } = useExperiences();
  const { pet } = usePet();
  const mapRef = useRef<MapView>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showPostCreator, setShowPostCreator] = useState(false);
  const [showEventCreator, setShowEventCreator] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [showMap, setShowMap] = useState(false);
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
    if (showMap) {
      requestUserLocation();
      setHasZoomedToUser(false); // Resetear zoom cuando se muestra el mapa
    }
  }, [showMap]);

  // Ajustar zoom cuando se obtiene la ubicación del usuario
  useEffect(() => {
    if (!userLocation || hasZoomedToUser || !showMap) {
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
  }, [userLocation, hasZoomedToUser, showMap]);

  // Ajustar zoom a experiencias SOLO si NO hay ubicación del usuario
  useEffect(() => {
    const shouldSkipExperiencesZoom =
      experiencesWithLocation.length === 0 ||
      !!userLocation ||
      hasZoomedToUser ||
      loading ||
      !showMap;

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
  }, [experiencesWithLocation, userLocation, hasZoomedToUser, loading, showMap]);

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
    } catch (error) {
      console.log('Error al obtener ubicación:', error);
    }
  };

  const getPetImage = (): ImageSourcePropType | null => {
    if (!pet?.type) return null;

    const petImages: Record<string, ImageSourcePropType> = {
      bear: require('../../assets/osito/face.png'),
      fox: require('../../assets/zorrito/face.png'),
      frog: require('../../assets/sapito/face.png'),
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

  const handleAddButton = () => {
    setShowCreateMenu(true);
  };

  const handleSelectExperience = () => {
    setShowPostCreator(true);
  };

  const handleSelectEvent = () => {
    setShowEventCreator(true);
  };

  const handlePostCreatorClose = () => {
    setShowPostCreator(false);
  };

  const handlePostCreated = (post: Post) => {
    console.log('Nueva publicación creada:', post);
    setPosts(prevPosts => [post, ...prevPosts]);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const experienceCards = useMemo<ExperienceCardProps[]>(
    () => experiences.map(mapExperienceToCard),
    [experiences]
  );

  const totalLocations = experiencesWithLocation.length;
  const petImage = getPetImage();

  return (
    <GridBackground>
      <View style={styles.container}>
        {/* Vista del mapa - mantenida montada */}
        <View style={[styles.viewContainer, showMap ? styles.visibleView : styles.hiddenView]}>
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

        {/* Vista de lista - mantenida montada */}
        <View style={[styles.viewContainer, !showMap ? styles.visibleView : styles.hiddenView]}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Image source={loadingGif} style={styles.loadingGif} />
              <Text style={styles.loadingText}>Cargando experiencias...</Text>
            </View>
          ) : (
            <ExperiencesList
              experiences={experienceCards}
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          )}
        </View>

        <View style={styles.floatingButton}>
          <TouchableOpacity
            onPress={handleAddButton}
            activeOpacity={0.8}
          >
            <Image
              source={require('../../assets/pixel-arts/littleButtons/add.png')}
              style={styles.floatingButtonIcon}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.floatingButtonRight}>
        
        <TouchableOpacity
          onPress={() => setShowMap(!showMap)}
          activeOpacity={0.8}
        >
          <Image
            source={
              showMap
                ? require('../../assets/pixel-arts/littleButtons/map_icon.png')
                : require('../../assets/pixel-arts/littleButtons/list_icon.png')
            }
            style={styles.floatingButtonIcon}
          />
        </TouchableOpacity>
        </View>

        <CreateOptionMenu
          visible={showCreateMenu}
          onClose={() => setShowCreateMenu(false)}
          onSelectExperience={handleSelectExperience}
          onSelectEvent={handleSelectEvent}
        />
        <PostCreatorScreen
          visible={showPostCreator}
          onClose={() => setShowPostCreator(false)}
          onPostCreated={handlePostCreated}
        />
        <EventCreatorScreen
          visible={showEventCreator}
          onClose={() => setShowEventCreator(false)}
          onEventCreated={(event) => {
            const post: Post = {
              id: event.id,
              title: event.title,
              description: event.description,
              imageUri: event.imageUri,
            };
            handlePostCreated(post);
          }}
        />

        {showExperienceDetails && selectedExperienceId && (
          <ExperienceDetails
            id={selectedExperienceId}
            visible={showExperienceDetails}
            onBack={handleCloseDetails}
          />
        )}
      </View>
    </GridBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  viewContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  visibleView: {
    opacity: 1,
    zIndex: 1,
  },
  hiddenView: {
    opacity: 0,
    zIndex: 0,
    pointerEvents: 'none',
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
    marginTop: SPACING.sm,
  },
  loadingGif: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    zIndex: 10,
  },
  floatingButtonRight: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    zIndex: 10,
  },
  floatingButtonIcon: {
    width: 64,
    height: 64,
    resizeMode: 'contain',
  },
  mapContainer: {
    flex: 1,
    margin: SPACING.md,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.colorBackground,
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
});
