import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProfileScreen } from '../screens/ProfileScreen';
import { PetScreen } from '../screens/PetScreen';
import { ExperiencesScreen } from '../screens/ExperiencesScreen';
import { MapScreen } from '../screens/MapScreen';
import { ExperienceDetailsScreen } from '../screens/ExperienceDetailsScreen';
import { SavedExperiencesScreen } from '../screens/SavedExperiencesScreen';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

import { AchievementsScreen } from '../screens/AchievementsScreen';
import { COLORS, FONT_FAMILY, SPACING } from '../styles/theme';
import { useMusic } from '../contexts/MusicContext';
import { Image } from 'react-native';

export type MainScreen = 'Home' | 'Experiences'| 'Pet' | 'Map' | 'ExperienceDetails' | 'Achievements' | 'Profile' | 'SavedExperiences';

interface MainAppProps {
  onLogout?: () => void;
  onRequestPetCreation?: () => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const MainApp: React.FC<MainAppProps> = ({ onLogout, onRequestPetCreation }) => {
  const [currentScreen, setCurrentScreen] = React.useState<MainScreen>('Pet');
  const [selectedExperienceId, setSelectedExperienceId] = React.useState<string | null>(null);
  const { isPlaying, toggleMusic } = useMusic();

  const openExperiencesCatalog = React.useCallback(() => {
    setCurrentScreen('Experiences');
  }, []);

  const [detailsBackScreen, setDetailsBackScreen] = React.useState<MainScreen>('Profile');

  const openExperienceDetail = React.useCallback((id: string, backTo?: MainScreen) => {
    setSelectedExperienceId(id);
    setDetailsBackScreen(backTo ?? currentScreen);
    setCurrentScreen('ExperienceDetails');
  }, []);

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
      case 'Achievements':
        return <AchievementsScreen />;
      case 'Map':
        return <MapScreen />;
      case 'Profile':
        return (
          <ProfileScreen
            onLogout={handleLogout}
            onOpenExperiencesCatalog={openExperiencesCatalog}
            onOpenExperience={openExperienceDetail}
            onSeeAllSaved={() => setCurrentScreen('SavedExperiences')}
            onOpenAchievements={() => setCurrentScreen('Achievements')}
          />
        )
      case 'SavedExperiences':
        return (
          <SavedExperiencesScreen
            onOpenExperience={(id) => openExperienceDetail(id, 'SavedExperiences')}
            onOpenExperiencesCatalog={openExperiencesCatalog}
          />
        );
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
      </View>

      {/* Botón flotante de música - siempre visible */}
      <TouchableOpacity
        style={styles.musicButton}
        onPress={toggleMusic}
        activeOpacity={0.75}
      >
        <Image
          source={
            isPlaying
              ? require('../../assets/buttons/music.png')
              : require('../../assets/buttons/music-off.png')
          }
          style={styles.musicButtonIcon}
        />
      </TouchableOpacity>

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
              <Ionicons
                name={currentScreen === 'Experiences' ? 'sparkles' : 'sparkles-outline'}
                size={24}
                color={currentScreen === 'Experiences' ? COLORS.primary : COLORS.greyText}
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
              <Ionicons
                name={currentScreen === 'Pet' ? 'paw' : 'paw-outline'}
                size={24}
                color={currentScreen === 'Pet' ? COLORS.primary : COLORS.greyText}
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
              style={[styles.navButton, currentScreen === 'Profile' && styles.navButtonActive]}
              onPress={() => setCurrentScreen('Profile')}
            >
              <Ionicons 
                name={currentScreen === 'Profile' ? 'person' : 'person-outline'} 
                size={24} 
                color={currentScreen === 'Profile' ? '#007AFF' : '#999'} 
              />
              <Text style={[styles.navText, currentScreen === 'Profile' && styles.navTextActive]}>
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
    top: SCREEN_HEIGHT * 0.25, // Al inicio de la segunda franja (25% de la altura de la pantalla)
    right: SPACING.md,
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
});
