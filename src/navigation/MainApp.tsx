import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Dimensions } from 'react-native';
import { ProfileScreen } from '../screens/ProfileScreen';
import { CompletedExperiencesScreen } from '../screens/CompletedExperiencesScreen';
import { PetScreen } from '../screens/PetScreen';
import { ExperiencesScreen } from '../screens/ExperiencesScreen';
import { MapScreen } from '../screens/MapScreen';
import { AchievementsScreen } from '../screens/AchievementsScreen';
import { ExperienceDetailsScreen } from '../screens/ExperienceDetailsScreen';
import { SavedExperiencesScreen } from '../screens/SavedExperiencesScreen';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

import { COLORS, FONT_FAMILY, SPACING } from '../styles/theme';
import { useMusic } from '../contexts/MusicContext';
import { Image } from 'react-native';

import { useEffect, useState } from 'react';
import { getCurrentUser, UserPreferences } from '../services';
import { PreferencesModal, RecommendationModal } from '../shared/components/RecommendationPopUps';
import { ExperienceDoc, fetchAnyRecommendation } from '../services/experiences';

export type MainScreen = 'Home' | 'Experiences'| 'Pet' | 'Map' | 'ExperienceDetails' | 'Achievements' | 'Profile' | 'SavedExperiences' | 'CompletedExperiences';

interface MainAppProps {
  onLogout?: () => void;
  onRequestPetCreation?: () => void;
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

export const MainApp: React.FC<MainAppProps> = ({ onLogout, onRequestPetCreation }) => {
  const [currentScreen, setCurrentScreen] = React.useState<MainScreen>('Pet');
  
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [recommendedExperience, setRecommendedExperience] = useState<ExperienceDoc | null>(null);
  const [openRecommendedExperience, setOpenRecommendedExperience] = useState(false);
  const [selectedExperienceId, setSelectedExperienceId] = React.useState<string | null>(null);
  

  useEffect(() => {
    const fetchRecommendation = async () => {
      const user = await getCurrentUser();
      if (user) {
        const needPreferences = user.preferences? user.preferences.interests ? user.preferences.interests.length > 0 ? false : true : true : true;
        if (needPreferences) {
          setShowPreferencesModal(true);
          return;
        }; 

        const enabled = user.notifications ? user.notifications.inAppRecommendations == false ? false : true : true; 
        if (enabled) {
          const recommendation = await fetchAnyRecommendation(user.preferences as UserPreferences);
          if (recommendation) {
            setRecommendedExperience(recommendation);
            setShowRecommendationModal(true);
          }
        }
      }
    };
    fetchRecommendation();
  }, []);

  const [openSettings, setOpenSettings] = useState(false);
  
  // Abrir settings del popup al iniciar
  React.useEffect(() => {
    if (openSettings) {
      setCurrentScreen('Profile');
      setShowSettings(true);
      setOpenSettings(false);
    }
  }, [openSettings]);

  // Abrir detalle de experiencia recomendada del pop up al iniciar
  React.useEffect(() => {
    if (openRecommendedExperience && recommendedExperience) {
      openExperienceDetail(recommendedExperience.id, 'Experiences');
      setOpenRecommendedExperience(false);
    }
  }, [openRecommendedExperience, recommendedExperience]);

  const [userName, setUserName] = React.useState<string>('Usuario');

  React.useEffect(() => {
    const loadUserName = async () => {
      try {
        if (auth.currentUser) {
          const firstName = auth.currentUser.displayName?.split(' ')[0];
          setUserName(firstName || 'Usuario');
        }
      } catch (error) {
        console.error('Error loading user name:', error);
      }
    };
    
    loadUserName();
  }, []);
  const { isPlaying, toggleMusic } = useMusic();

  const openExperiencesCatalog = React.useCallback(() => {
    setCurrentScreen('Experiences');
  }, []);

  const [detailsBackScreen, setDetailsBackScreen] = React.useState<MainScreen>('Profile');

  const openExperienceDetail = React.useCallback((id: string, backTo?: MainScreen) => {
    setSelectedExperienceId(id);
    setDetailsBackScreen(backTo ?? currentScreen);
    setCurrentScreen('ExperienceDetails');
  }, [currentScreen]);

  const handleLogout = React.useCallback(async () => {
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
            onOpenSavedExperiences={() => setCurrentScreen('SavedExperiences')}
          />
        );
      case 'Experiences':
        return <ExperiencesScreen />;
      case 'ExperienceDetails':
          return selectedExperienceId ? (
            <ExperienceDetailsScreen id={selectedExperienceId} visible={true} onBack={() => {setCurrentScreen(detailsBackScreen);}}/>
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
            onSeeAllSaved={() => setCurrentScreen('SavedExperiences')}
            onOpenAchievements={() => setCurrentScreen('Achievements')}
            onSeeAllCompleted={() => setCurrentScreen('CompletedExperiences')}
            showSettings={showSettings}
            onCloseSettings={() => setShowSettings(false)}
          />
        )
      case 'SavedExperiences':
        return (
          <SavedExperiencesScreen
            onOpenExperience={(id) => openExperienceDetail(id, 'SavedExperiences')}
            onOpenExperiencesCatalog={openExperiencesCatalog}
          />
        );
      case 'CompletedExperiences':
        return (
          <CompletedExperiencesScreen 
            onOpenExperience={(id) => openExperienceDetail(id, 'CompletedExperiences')}
            onOpenExperiencesCatalog={openExperiencesCatalog}
          />
        );
      case 'Achievements':
        return <AchievementsScreen />;
      default:
        return <PetScreen onRequestPetCreation={onRequestPetCreation} />;
    }
  };

  const showBottomNav = currentScreen !== 'ExperienceDetails';  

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
            setOpenSettings(true);
          }}
        />
        <RecommendationModal
          visible={showRecommendationModal}
          experience={recommendedExperience}
          onClose={() => setShowRecommendationModal(false)}
          onAccept={() => {
            setShowRecommendationModal(false);
            setOpenRecommendedExperience(true);
          }}
        />
      </View>

      {/* Botón flotante de música - siempre visible */}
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
        <View style={styles.navigationWrapper}>
          <View style={styles.pixelFrame}>
            <View style={styles.pixelInner} />
            <View style={styles.navigation}>

            <TouchableOpacity
              style={[styles.navButton, currentScreen === 'Experiences' && styles.navButtonActive]}
              onPress={() => setCurrentScreen('Experiences')}
            >
              <Image
                  source={
                    currentScreen === 'Experiences'
                      ? experiencesIcons.active
                      : experiencesIcons.inactive
                  }
                  style={styles.navIcon}
                />
              <Text
                style={[styles.navText, currentScreen === 'Experiences' && styles.navTextActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                ellipsizeMode="clip"
              >
                Experiencias
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navButton, currentScreen === 'Pet' && styles.navButtonActive]}
              onPress={() => setCurrentScreen('Pet')}
            >
              <Image
                  source={currentScreen === 'Pet' ? petIcons.active : petIcons.inactive}
                  style={styles.navIcon}
                />
              <Text
                style={[styles.navText, currentScreen === 'Pet' && styles.navTextActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                ellipsizeMode="clip"
              >
                Mascota
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.navButton, (currentScreen === 'Profile' || currentScreen === 'Achievements' || currentScreen === 'SavedExperiences' || currentScreen === 'CompletedExperiences') && styles.navButtonActive]}
              onPress={() => setCurrentScreen('Profile')}
            >
              <Image
                  source={
                    currentScreen === 'Profile' || currentScreen === 'Achievements' || currentScreen === 'SavedExperiences' || currentScreen === 'CompletedExperiences'
                      ? profileIcons.active
                      : profileIcons.inactive
                  }
                  style={styles.navIcon}
                />
              <Text style={[styles.navText, (currentScreen === 'Profile' || currentScreen === 'Achievements' || currentScreen === 'SavedExperiences' || currentScreen === 'CompletedExperiences') && styles.navTextActive]}>
                Perfil
              </Text>
            </TouchableOpacity>
          </View>
            <View style={styles.cornerAccent} />
            <View style={[styles.cornerAccent, styles.cornerAccentBottom]} />
          </View>
        </View>
      )}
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
    paddingBottom: Platform.select({ ios: SPACING.md, android: SPACING.sm }),
    paddingTop: SPACING.sm,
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
    top: 128, // Al inicio de la segunda franja (25% de la altura de la pantalla)
    left: SPACING.md,
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    zIndex: 10,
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
});
