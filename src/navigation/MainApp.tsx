import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
  Image,
} from 'react-native';

import { ProfileScreen } from '../screens/ProfileScreen';
import { CompletedExperiencesScreen } from '../screens/CompletedExperiencesScreen';
import { PetScreen } from '../screens/PetScreen';
import { ExperiencesScreen } from '../screens/ExperiencesScreen';
import { MapScreen } from '../screens/MapScreen';
import { AchievementsScreen } from '../screens/AchievementsScreen';
import { ExperienceDetailsScreen } from '../screens/ExperienceDetailsScreen';
import { SavedExperiencesScreen } from '../screens/SavedExperiencesScreen';
import { MainTutorialOverlay } from '../shared/components/TutorialOverlay';

import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

import { FONT_FAMILY, SPACING, COLORS } from '../styles/theme';
import { useMusic } from '../contexts/MusicContext';

import { getCurrentUser, UserPreferences } from '../services';
import {
  PreferencesModal,
  RecommendationModal,
} from '../shared/components/RecommendationPopUps';
import { ExperienceDoc, fetchAnyRecommendation } from '../services/experiences';

export type MainScreen =
  | 'Home'
  | 'Experiences'
  | 'Pet'
  | 'Map'
  | 'ExperienceDetails'
  | 'Achievements'
  | 'Profile'
  | 'SavedExperiences'
  | 'CompletedExperiences';

interface MainAppProps {
  onLogout?: () => void;
  onRequestPetCreation?: () => void;
  startTutorialOnMount?: boolean;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const experiencesIcons = {
  active: require('../../assets/pixel-arts/nav/experiences-bold.png'),
  inactive: require('../../assets/pixel-arts/nav/experiences.png'),
};
const petIcons = {
  active: require('../../assets/pixel-arts/nav/paw-bold.png'),
  inactive: require('../../assets/pixel-arts/nav/paw.png'),
};
const profileIcons = {
  active: require('../../assets/pixel-arts/nav/perfil-bold.png'),
  inactive: require('../../assets/pixel-arts/nav/perfil.png'),
};

export const MainApp: React.FC<MainAppProps> = ({
  onLogout,
  onRequestPetCreation,
  startTutorialOnMount = true,
}) => {
  const [currentScreen, setCurrentScreen] = useState<MainScreen>('Pet');

  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);

  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [recommendedExperience, setRecommendedExperience] =
    useState<ExperienceDoc | null>(null);
  const [openRecommendedExperience, setOpenRecommendedExperience] =
    useState(false);
  const [selectedExperienceId, setSelectedExperienceId] =
    useState<string | null>(null);

  const [openPreferences, setOpenPreferences] = useState(false);
  const [userName, setUserName] = useState<string>('Usuario');
  const [detailsBackScreen, setDetailsBackScreen] =
    useState<MainScreen>('Profile');

  const { isPlaying, toggleMusic } = useMusic();

  // Tutorial: 0 = no se muestra; 1 = Welcome; 2 = Experiencias; 3 = Mascota; 4 = Perfil
  const [tutorialStep, setTutorialStep] = useState<number>(0);

  // Arrancar tutorial si viene seteado desde App (caso: luego de signup + creación de mascota)
  useEffect(() => {
    if (startTutorialOnMount) {
      setTutorialStep(1);
    }
  }, [startTutorialOnMount]);

  // Recomendaciones: sólo cuando el tutorial ya terminó (tutorialStep === 0)
  useEffect(() => {
    const fetchRecommendation = async () => {
      try {
        if (tutorialStep !== 0 || startTutorialOnMount) {
          console.log(
            '[Reco] Aún no mostramos recomendaciones porque el tutorial está activo'
          );
          return;
        }

        const user = await getCurrentUser();

        if (!user) return;

        const prefs =
          user.preferences ?? { interests: [], maxDistance: 0 };
        const needPreferences = !(
          prefs.interests?.length > 0 && prefs.maxDistance > 0
        );
        console.log('[Reco] needPreferences =', needPreferences);

        if (needPreferences) {
          setShowPreferencesModal(true);
          return;
        }

        if (user.notifications?.inAppRecommendations) {
          const recommendation = await fetchAnyRecommendation(
            prefs as UserPreferences
          );
          console.log(
            '[Reco] recommendation encontrada =',
            !!recommendation
          );
          if (recommendation) {
            setRecommendedExperience(recommendation);
            setShowRecommendationModal(true);
          }
        }
      } catch (e) {
        console.log('[Reco] Error en fetchRecommendation:', e);
      }
    };

    fetchRecommendation();
  }, [tutorialStep]);

  // Abrir settings del popup al iniciar
  useEffect(() => {
    if (openPreferences) {
      setCurrentScreen('Profile');
      setShowPreferences(true);
      setOpenPreferences(false);
    }
  }, [openPreferences]);

  // Abrir detalle de experiencia recomendada
  useEffect(() => {
    if (openRecommendedExperience && recommendedExperience) {
      openExperienceDetail(recommendedExperience.id, 'Experiences');
      setOpenRecommendedExperience(false);
    }
  }, [openRecommendedExperience, recommendedExperience]);

  // Cargar nombre de usuario
  useEffect(() => {
    const loadUserName = async () => {
      try {
        if (auth.currentUser) {
          const firstName =
            auth.currentUser.displayName?.split(' ')[0];
          setUserName(firstName || 'Usuario');
        }
      } catch (error) {
        console.error('Error loading user name:', error);
      }
    };

    loadUserName();
  }, []);

  const openExperiencesCatalog = useCallback(() => {
    setCurrentScreen('Experiences');
  }, []);

  const openExperienceDetail = useCallback(
    (id: string, backTo?: MainScreen) => {
      setSelectedExperienceId(id);
      setDetailsBackScreen(backTo ?? currentScreen);
      setCurrentScreen('ExperienceDetails');
    },
    [currentScreen]
  );

  const handleLogout = useCallback(async () => {
    try {
      await signOut(auth);
      onLogout?.();
    } catch (e) {
      console.log('signOut error', e);
    }
  }, [onLogout]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Pet':
        return (
          <PetScreen
            onRequestPetCreation={onRequestPetCreation}
            onOpenAchievements={() => setCurrentScreen('Achievements')}
            onOpenSavedExperiences={() =>
              setCurrentScreen('SavedExperiences')
            }
          />
        );
      case 'Experiences':
        return <ExperiencesScreen />;
      case 'ExperienceDetails':
        return selectedExperienceId ? (
          <ExperienceDetailsScreen
            id={selectedExperienceId}
            visible={true}
            onBack={() => {
              setCurrentScreen(detailsBackScreen);
            }}
          />
        ) : (
          <ExperiencesScreen />
        );
      case 'Map':
        return <MapScreen />;
      case 'Profile':
        return (
          <ProfileScreen
            username={userName}
            onLogout={handleLogout}
            onOpenExperiencesCatalog={openExperiencesCatalog}
            onOpenExperience={openExperienceDetail}
            onSeeAllSaved={() =>
              setCurrentScreen('SavedExperiences')
            }
            onOpenAchievements={() =>
              setCurrentScreen('Achievements')
            }
            onSeeAllCompleted={() =>
              setCurrentScreen('CompletedExperiences')
            }
            showPreferences={showPreferences}
            onClosePreferences={() => setShowPreferences(false)}
          />
        );
      case 'SavedExperiences':
        return (
          <SavedExperiencesScreen
            onOpenExperience={(id) =>
              openExperienceDetail(id, 'SavedExperiences')
            }
            onOpenExperiencesCatalog={openExperiencesCatalog}
          />
        );
      case 'CompletedExperiences':
        return (
          <CompletedExperiencesScreen
            onOpenExperience={(id) =>
              openExperienceDetail(id, 'CompletedExperiences')
            }
            onOpenExperiencesCatalog={openExperiencesCatalog}
          />
        );
      case 'Achievements':
        return <AchievementsScreen />;
      default:
        return (
          <PetScreen onRequestPetCreation={onRequestPetCreation} />
        );
    }
  };

  const showBottomNav = currentScreen !== 'ExperienceDetails';

  const handleSkipTutorial = () => {
    startTutorialOnMount = false;
    setTutorialStep(0);
  };

  const handleNextTutorial = () => {
    if (tutorialStep >= 4) {
      setTutorialStep(0);
      startTutorialOnMount = false;

    } else {
      setTutorialStep((prev) => prev + 1);
    }
  };

  // Flags para resaltar botones de la nav durante el tutorial
  const highlightExperiences = tutorialStep === 2;
  const highlightPet = tutorialStep === 3;
  const highlightProfile = tutorialStep === 4;

  return (
    <View style={styles.container}>
      {/* Contenido principal */}
      <View style={styles.content}>
        {renderScreen()}

        <PreferencesModal
          visible={showPreferencesModal}
          onClose={() => setShowPreferencesModal(false)}
          onAccept={() => {
            setShowPreferencesModal(false);
            setOpenPreferences(true);
          }}
        />
        <RecommendationModal
          visible={showRecommendationModal && tutorialStep === 0}
          experience={recommendedExperience}
          onClose={() => setShowRecommendationModal(false)}
          onAccept={() => {
            setShowRecommendationModal(false);
            setOpenRecommendedExperience(true);
          }}
        />
      </View>

      {/* Botón flotante de música */}
      {currentScreen === 'Pet' && (
        <TouchableOpacity
          style={styles.musicButton}
          onPress={toggleMusic}
          activeOpacity={0.75}
        >
          <Image
            source={
              isPlaying
                ? require('../../assets/pixel-arts/littleButtons/music.png')
                : require('../../assets/pixel-arts/littleButtons/musicnt.png')
            }
            style={styles.musicButtonIcon}
          />
        </TouchableOpacity>
      )}

      {/* Navegación personalizada */}
      {showBottomNav && (
        <View style={[
          styles.navigationWrapper,
          (highlightExperiences || highlightPet || highlightProfile) && styles.navigationHighlighted
        ]}>
          <View style={styles.pixelFrame}>
            <View style={styles.pixelInner} />
            <View style={styles.navigation}>
              {/* EXPERIENCIAS */}
              <TouchableOpacity
                style={[
                  styles.navButton,
                  (currentScreen === 'Experiences' ||
                    highlightExperiences) &&
                  styles.navButtonActive,
                  highlightExperiences && styles.highlight,
                ]}
                onPress={() => setCurrentScreen('Experiences')}
              >
                <Image
                  source={
                    currentScreen === 'Experiences' ||
                      highlightExperiences
                      ? experiencesIcons.active
                      : experiencesIcons.inactive
                  }
                  style={styles.navIcon}
                />
                <Text
                  style={[
                    styles.navText,
                    (currentScreen === 'Experiences' ||
                      highlightExperiences) &&
                    styles.navTextActive,
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  ellipsizeMode="clip"
                >
                  Experiencias
                </Text>
              </TouchableOpacity>

              {/* MASCOTA */}
              <TouchableOpacity
                style={[
                  styles.navButton,
                  ((currentScreen === 'Pet' || highlightPet) &&
                    !highlightExperiences &&
                    !highlightProfile) &&
                  styles.navButtonActive,
                  highlightPet && styles.highlight,
                ]}
                onPress={() => setCurrentScreen('Pet')}
              >
                <Image
                  source={
                    (currentScreen === 'Pet' || highlightPet) &&
                      !highlightExperiences &&
                      !highlightProfile
                      ? petIcons.active
                      : petIcons.inactive
                  }
                  style={styles.navIcon}
                />
                <Text
                  style={[
                    styles.navText,
                    ((currentScreen === 'Pet' || highlightPet) &&
                      !highlightExperiences &&
                      !highlightProfile) &&
                    styles.navTextActive,
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  ellipsizeMode="clip"
                >
                  Mascota
                </Text>
              </TouchableOpacity>

              {/* PERFIL */}
              <TouchableOpacity
                style={[
                  styles.navButton,
                  (currentScreen === 'Profile' ||
                    currentScreen === 'Achievements' ||
                    currentScreen === 'SavedExperiences' ||
                    currentScreen === 'CompletedExperiences' ||
                    highlightProfile) &&
                  styles.navButtonActive,
                  highlightProfile && styles.highlight,
                ]}
                onPress={() => setCurrentScreen('Profile')}
              >
                <Image
                  source={
                    currentScreen === 'Profile' ||
                      currentScreen === 'Achievements' ||
                      currentScreen === 'SavedExperiences' ||
                      currentScreen === 'CompletedExperiences' ||
                      highlightProfile
                      ? profileIcons.active
                      : profileIcons.inactive
                  }
                  style={styles.navIcon}
                />
                <Text
                  style={[
                    styles.navText,
                    (currentScreen === 'Profile' ||
                      currentScreen === 'Achievements' ||
                      currentScreen === 'SavedExperiences' ||
                      currentScreen ===
                      'CompletedExperiences' ||
                      highlightProfile) &&
                    styles.navTextActive,
                  ]}
                >
                  Perfil
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.cornerAccent} />
            <View
              style={[
                styles.cornerAccent,
                styles.cornerAccentBottom,
              ]}
            />
          </View>
        </View>
      )}

      <MainTutorialOverlay
        step={tutorialStep}
        onSkip={handleSkipTutorial}
        onNext={handleNextTutorial}
      />

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.mainBackground,
  },
  content: {
    flex: 1,
  },
  navigationWrapper: {
    paddingHorizontal: SPACING.sm,
    paddingBottom: Platform.select({
      ios: SPACING.md,
      android: SPACING.sm,
    }),
    paddingTop: SPACING.sm,
  },
  navigationHighlighted: {
    zIndex: 10000,
    elevation: 10000,
  },
  pixelFrame: {
    position: 'relative',
    borderRadius: 28,
    borderWidth: 3,
    borderColor: '#8b5a2b',
    backgroundColor: '#8b5a2b',
    padding: 1.5,
    shadowColor: '#3b2412',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: Platform.OS === 'android' ? 8 : 0,
  },
  pixelInner: {
    position: 'absolute',
    inset: 7,
    borderWidth: 2,
    borderColor: '#f1d7a5',
    borderRadius: 20,
    opacity: 0.4,
  },
  navigation: {
    position: 'relative',
    flexDirection: 'row',
    backgroundColor: '#fbe9c8',
    borderRadius: 20,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f1d7a5',
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 14,
    marginHorizontal: 2,
  },
  navButtonActive: {
    backgroundColor: '#fdf1d6',
    borderWidth: 2,
    borderColor: COLORS.highlights,
    shadowColor: '#b68b3b',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: Platform.OS === 'android' ? 4 : 0,
  },
  navText: {
    color: '#6d5834',
    marginTop: 4,
    fontFamily: FONT_FAMILY.titles,
    letterSpacing: 0.5,
    textAlign: 'center',
    fontSize: 7,
    lineHeight: 11,
  },
  navTextActive: {
    color: '#3c2b15',
  },
  cornerAccent: {
    position: 'absolute',
    top: -6,
    left: SPACING.md + 8,
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: '#f8d787',
    borderWidth: 2,
    borderColor: '#8b5a2b',
  },
  cornerAccentBottom: {
    top: undefined,
    bottom: -6,
    right: SPACING.md + 8,
    left: undefined,
  },
  musicButton: {
    position: 'absolute',
    top: 128,
    left: SPACING.md,
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    zIndex: 1000,
  },
  musicButtonIcon: {
    width: 64,
    height: 64,
    resizeMode: 'contain',
  },
  navIcon: {
    width: 35,
    height: 35,
    resizeMode: 'contain',
  },
  highlight: {
    zIndex: 10000,
    elevation: 10000,
  }
});