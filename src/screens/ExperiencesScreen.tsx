import React, { useMemo, useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Platform, Dimensions } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import type { ExperienceDoc } from '../services/experiences';
import { ExperienceCardProps, ExperiencesList, CreateOptionMenu } from '../shared/components';
import { ExperienceDetails } from '../shared/components/ExperienceDetails';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING, THEME_COLORS } from '../styles/theme';
import { PostCreatorScreen } from './PostCreatorScreen';
import { EventCreatorScreen } from './EventCreatorScreen';
import GridBackground from '../shared/components/gridBackgraound';
import SearchBar from '../shared/components/SearchBar';
import { useExperiences } from '../hooks/useExperiences';
import { useAuth } from '../hooks/useAuth';
import SavedReminderBanner from '../shared/components/SavedReminderBanner';
import SavedReminderModal from '../shared/components/SavedReminderModal';
import { fetchSavedExperiencesForUser } from '../services/experiences';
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
import { CategoriesSelection } from '../shared/components/CategoriesSelection';
import { getCurrentUser } from '../services';

// Module-level flag: remains for the app session so modal is shown only once per launch
let hasShownSavedModal = false;

type Props = {
  onOpenDetails?: (id: string) => void;
};

const mapExperienceToCard = (experience: ExperienceDoc): ExperienceCardProps => ({
  id: experience.id,
  title: experience.title,
  description: experience.description,
  imageUri: experience.thumbnailUrl,
  userId: experience.userId,
  // compute startsToday from experience.type.dateRange[0] or experience.startTime/date
  startsToday: (() => {
    try {
      // Only consider events (type 'evento' or explicit startTime).
      const isEvent = (experience as any)?.type?.type === 'evento' || !!(experience as any)?.startTime;
      if (!isEvent) return false;

      const maybeDate = (experience as any)?.type?.dateRange?.[0] ?? experience.startTime;
      if (!maybeDate) return false;
      const d = new Date(maybeDate);
      if (Number.isNaN(d.getTime())) return false;
      const now = new Date();
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    } catch (e) {
      return false;
    }
  })(),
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
  const themeKey = useTheme();
  const THEME = THEME_COLORS[themeKey] ?? THEME_COLORS.default;
  const [refreshing, setRefreshing] = useState(false);
  const user = useAuth();
  const [savedItems, setSavedItems] = useState<ExperienceDoc[]>([]);
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(true);
  const savedModalShownRef = useRef(false);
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

  const [canAddPosts, setCanAddPosts] = useState(false);
  useEffect(() => {
    getCurrentUser().then(user => {
      setCanAddPosts(user?.hostRole.enabled ?? false);
    });
  }, []);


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

  // Search/filter states
  const [query, setQuery] = useState('');
  const [filteredCards, setFilteredCards] = useState<ExperienceCardProps[]>(experienceCards);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'topRated'>('recent');
  const [dropdownTop, setDropdownTop] = useState<number | null>(null);
  const [dropdownBottom, setDropdownBottom] = useState<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // derive all categories available from experiences
  const allCategories = useMemo(() => {
    const s = new Set<string>();
    for (const e of experiences) {
      const cats: any = (e as any).categories;
      if (Array.isArray(cats)) for (const c of cats) if (c) s.add(String(c));
    }
    return Array.from(s);
  }, [experiences]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const q = query.trim().toLowerCase();
      const matched = experiences.filter(e => {
        // text match
        const title = String(e.title || '').toLowerCase();
        const desc = String(e.description || '').toLowerCase();
        const textMatch = !q || title.includes(q) || desc.includes(q);
        if (!textMatch) return false;
        // category match (if any selected)
        if (selectedCategories.length === 0) return true;
        const cats: any = (e as any).categories;
        if (!Array.isArray(cats)) return false;
        return selectedCategories.some(sc => cats.includes(sc));
      });

      // Apply sorting
      const sorted = [...matched].sort((a, b) => {
        if (sortBy === 'recent') {
          const ta = a.date ? new Date(a.date).getTime() : 0;
          const tb = b.date ? new Date(b.date).getTime() : 0;
          return tb - ta;
        }
        if (sortBy === 'topRated') {
            const extractRating = (x: any) => {
              if (x == null) return Number.NEGATIVE_INFINITY;
              const s = String(x);
              const m = s.match(/-?\d+(?:[.,]\d+)?/);
              if (!m) return Number.NEGATIVE_INFINITY;
              const n = parseFloat(m[0].replace(',', '.'));
              return Number.isFinite(n) ? n : Number.NEGATIVE_INFINITY;
            };
            const ra = extractRating((a as any).rating);
            const rb = extractRating((b as any).rating);
            if (rb !== ra) return rb - ra; // descending: higher rating first
            // tie-breaker: fallback to title alphabetical
            const ta = String(a.title || '').toLowerCase();
            const tb = String(b.title || '').toLowerCase();
            if (ta < tb) return -1;
            if (ta > tb) return 1;
            return 0;
        }
        return 0;
      });

      const out = sorted.map(mapExperienceToCard);
      setFilteredCards(out);
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [experiences, query, selectedCategories, sortBy]);

  // Load saved experiences for banner
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        if (!user) {
          setSavedItems([]);
          return;
        }
        const docs = await fetchSavedExperiencesForUser(user.uid);
        if (cancelled) return;
        // keep only those that still exist in experiences (optional)
        setSavedItems(docs.slice(0, 10));
      } catch (e) {
        console.warn('Error loading saved experiences for banner', e);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [user, experiences]);

  // Load user's notification preference for saved reminders
  useEffect(() => {
    let cancelled = false;
    const loadPref = async () => {
      try {
        const u = await getCurrentUser();
        if (cancelled) return;
        setRemindersEnabled(u?.notifications?.reminders ?? true);
      } catch (e) {
        console.warn('Error loading user notification preferences', e);
      }
    };
    loadPref();
    return () => { cancelled = true; };
  }, [user]);

  useEffect(() => {
    // When saved items load, check the user's preference before showing modal
    let cancelled = false;
    const maybeShow = async () => {
      try {
        if (cancelled) return;
        if (savedItems.length === 0) return;
        if (hasShownSavedModal) return;
        // re-read preference to respect recent changes
        const u = await getCurrentUser();
        const enabled = u?.notifications?.reminders ?? remindersEnabled;
        if (!enabled) return;
        console.log('[SavedReminder] showing modal from savedItems effect');
        hasShownSavedModal = true;
        setShowSavedModal(true);
      } catch (e) {
        console.warn('Error checking reminders preference', e);
      }
    };
    maybeShow();
    return () => { cancelled = true; };
  }, [savedItems, remindersEnabled]);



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
            <View style={styles.contentArea}>
            <View
              style={styles.searchRow}
              onLayout={(e) => {
                const layout = e.nativeEvent.layout;
                setDropdownTop(layout.y + layout.height);
              }}
            >
              <View style={styles.searchWrapper}>
                <SearchBar value={query} onChange={setQuery} onClear={() => setQuery('')} style={{ width: '100%' }} />
              </View>
              <TouchableOpacity
                onPress={() => setShowSortDropdown(prev => !prev)}
                style={[styles.sortBtn, { borderColor: '#f1d7a5', backgroundColor: '#fbe9c8' }]}
                accessibilityLabel="Ordenar"
              >
                <Ionicons name="swap-vertical" size={18} color={THEME.colorText} />
              </TouchableOpacity>
              {(() => {
                const filterActive = showCategoryDropdown || selectedCategories.length > 0;
                return (
                  <TouchableOpacity
                    onPress={() => setShowCategoryDropdown(prev => !prev)}
                    style={[
                      styles.filterBtn,
                      filterActive
                        ? { borderColor: THEME.primary, backgroundColor: THEME.primary }
                        : { borderColor: '#f1d7a5', backgroundColor: '#fbe9c8' },
                    ]}
                    accessibilityLabel="Filtrar por categoría"
                  >
                    <Ionicons name="filter" size={18} color={filterActive ? '#fff' : THEME.colorText} />
                  </TouchableOpacity>
                );
              })()}
            </View>

            {showSortDropdown && (
              <>
                <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => { setShowSortDropdown(false); setShowCategoryDropdown(false); }} />
                <View style={[styles.sortDropdownAbsolute, { top: dropdownTop ?? 80, borderColor: THEME.borderDark, backgroundColor: THEME.colorBackground }] }>
                  <TouchableOpacity
                    style={[styles.sortOption, sortBy === 'recent' && { backgroundColor: THEME.primary }]}
                    onPress={() => { setSortBy('recent'); setShowSortDropdown(false); }}
                  >
                    <Text style={[styles.sortOptionText, sortBy === 'recent' && { color: '#fff' }]}>Añadidas recientemente</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.sortOption, sortBy === 'topRated' && { backgroundColor: THEME.primary }]}
                    onPress={() => { setSortBy('topRated'); setShowSortDropdown(false); }}
                  >
                    <Text style={[styles.sortOptionText, sortBy === 'topRated' && { color: '#fff' }]}>Mejor valoradas</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {showCategoryDropdown && (
              <>
                <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowCategoryDropdown(false)} />
                {(() => {
                  const { height: winH } = Dimensions.get('window');
                  const space = dropdownBottom != null
                    ? dropdownBottom - 24
                    : dropdownTop != null
                      ? Math.max(120, winH - dropdownTop - 24)
                      : 300;
                  const maxH = Math.min(space, 520);
                  return (
                    <View style={[styles.dropdownAbsolute, (dropdownBottom != null ? { bottom: dropdownBottom } : { top: dropdownTop ?? 80 }), { borderColor: THEME.borderLight, backgroundColor: THEME.mainBackground, maxHeight: maxH }] }>
                      <Text style={[styles.dropdownTitle, { color: THEME.colorText, borderColor: THEME.borderLight }]}>Filtrar categorías</Text>
                      <ScrollView contentContainerStyle={{ padding: SPACING.md }}>
                        <CategoriesSelection
                          selectedInterests={selectedCategories}
                          onToggleInterest={(cat: string) =>
                            setSelectedCategories(prev =>
                              prev.includes(cat) ? prev.filter(x => x !== cat) : [...prev, cat]
                            )
                          }
                        />
                      </ScrollView>
                    </View>
                  );
                })()}
              </>
            )}

            {remindersEnabled && savedItems && savedItems.length > 0 && (
              <SavedReminderBanner
                items={savedItems}
                onOpen={(id) => handleViewDetails(id)}
              />
            )}

            <ExperiencesList
                experiences={filteredCards}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                highlight={query}
            />
            
            <SavedReminderModal
              visible={showSavedModal}
              items={savedItems}
              loading={false}
              onOpen={(id: string) => {
                setShowSavedModal(false);
                handleViewDetails(id);
              }}
              onClose={() => setShowSavedModal(false)}
              onSeeAllSaved={() => {
                // fallback: just close modal; navigation to a saved-items screen could be added here
                setShowSavedModal(false);
              }}
            />
            </View>
        )}
        </View>

        {canAddPosts && (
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
        )}
        <View style={styles.floatingButtonRight}>
                
        <TouchableOpacity
          onPress={() => setShowMap(!showMap)}
          activeOpacity={0.8}
        >
          <Image
            source={
              showMap
                ? require('../../assets/pixel-arts/littleButtons/list_icon.png')
                : require('../../assets/pixel-arts/littleButtons/map_icon.png')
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
  //////////////////////////////////////////////
  categoryIconBtn: {
    backgroundColor: '#fbe9c8',
    borderWidth: 2,
    borderColor: '#f1d7a5',
    borderRadius: 18,
    padding: 6,
    width: 40,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categorySpacer: {
    width: 40,
    height: 36,
  },
  contentArea: {
    flex: 1,
    paddingTop: SPACING.xl,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  searchWrapper: {
    flex: 1,
  }
  ,
  filterBtn: {
    width: 40,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  dropdown: {
    marginHorizontal: SPACING.md,
    marginTop: SPACING.xs,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: SPACING.xs,
  },
  dropdownContent: {
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
  },
  dropdownAbsolute: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    zIndex: 20,
    elevation: 10,
    borderRadius: 10,
    paddingVertical: SPACING.xs,
    maxHeight: 300,
    borderWidth: 1,
  },
  dropdownContentVertical: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    alignItems: 'stretch',
  },
  chipRow: {
    width: '100%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    marginVertical: SPACING.xs,
    justifyContent: 'flex-start',
  },
  dropdownTitle: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
  },
  sortBtn: {
    width: 40,
    height: 36,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
    marginRight: SPACING.xs,
  },
  sortDropdownAbsolute: {
    position: 'absolute',
    right: SPACING.md,
    zIndex: 25,
    elevation: 12,
    borderRadius: 8,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    width: 200,
  },
  sortOption: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  sortOptionText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    zIndex: 15,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    marginRight: SPACING.sm,
  },
  chipText: {
    color: COLORS.text,
    fontFamily: FONT_FAMILY.regularText,
  },
});
