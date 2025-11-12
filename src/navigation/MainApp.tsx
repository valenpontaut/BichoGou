import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProfileScreen } from '../screens/ProfileScreen';
import { PetScreen } from '../screens/PetScreen';
import { ExperiencesScreen } from '../screens/ExperiencesScreen';
import { MapScreen } from '../screens/MapScreen';
import { ExperienceDetails } from '../shared/components/ExperienceDetails';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

export type MainScreen = 'Profile' | 'Experiences'| 'Pet' | 'Map' | 'ExperienceDetails';

interface MainAppProps {
  onLogout?: () => void;
  onRequestPetCreation?: () => void;
}

export const MainApp: React.FC<MainAppProps> = ({ onLogout, onRequestPetCreation }) => {
  const [currentScreen, setCurrentScreen] = React.useState<MainScreen>('Pet');
  const [selectedExperienceId, setSelectedExperienceId] = React.useState<string | null>(null);

  const openExperiencesCatalog = React.useCallback(() => {
    setCurrentScreen('Experiences');
  }, []);

  const openExperienceDetail = React.useCallback((id: string) => {
    setSelectedExperienceId(id);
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
          return <PetScreen onRequestPetCreation={onRequestPetCreation} />;
      case 'Experiences':
        return <ExperiencesScreen />;
      case 'ExperienceDetails':
          return selectedExperienceId ? (
            <ExperienceDetails id={selectedExperienceId} visible={true} />
          ) : (
            <ExperiencesScreen />
          );
      case 'Map':
        return <MapScreen />;
      case 'Profile':
        return (
          <ProfileScreen
            onLogout={handleLogout}
            onOpenExperiencesCatalog={openExperiencesCatalog}
            onOpenExperience={openExperienceDetail}
            onSeeAllSaved={openExperiencesCatalog}   // “Ver todas” → catálogo
          />
        )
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

      {/* Navegación personalizada */}
      <View style={styles.navigation}>

        <TouchableOpacity 
          style={[styles.navButton, currentScreen === 'Experiences' && styles.navButtonActive]}
          onPress={() => setCurrentScreen('Experiences')}
        >
          <Ionicons 
            name={currentScreen === 'Experiences' ? 'sparkles' : 'sparkles-outline'} 
            size={24} 
            color={currentScreen === 'Experiences' ? '#007AFF' : '#999'} 
          />
          <Text style={[styles.navText, currentScreen === 'Experiences' && styles.navTextActive]}>
            Experiencias
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.navButton, currentScreen === 'Map' && styles.navButtonActive]}
          onPress={() => setCurrentScreen('Map')}
        >
          <Ionicons 
            name={currentScreen === 'Map' ? 'map' : 'map-outline'} 
            size={24} 
            color={currentScreen === 'Map' ? '#007AFF' : '#999'} 
          />
          <Text style={[styles.navText, currentScreen === 'Map' && styles.navTextActive]}>
            Mapa
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.navButton, currentScreen === 'Pet' && styles.navButtonActive]}
          onPress={() => setCurrentScreen('Pet')}
        >
          <Ionicons 
            name={currentScreen === 'Pet' ? 'paw' : 'paw-outline'} 
            size={24} 
            color={currentScreen === 'Pet' ? '#007AFF' : '#999'} 
          />
          <Text style={[styles.navText, currentScreen === 'Pet' && styles.navTextActive]}>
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
  navigation: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e1e5e9',
    paddingBottom: 28,
    paddingTop: 5,
    height: 78,
  },
  navButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
  },
  navButtonActive: {
    // Estilo para botón activo si necesitas algo específico
  },
  navText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#999',
    marginTop: 2,
  },
  navTextActive: {
    color: '#007AFF',
  },
});
