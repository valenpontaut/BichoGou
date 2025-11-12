import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../screens/HomeScreen';
import { PetScreen } from '../screens/PetScreen';
import { ExperiencesScreen } from '../screens/ExperiencesScreen';
import { MapScreen } from '../screens/MapScreen';
import { ExperienceDetails } from '../shared/components/ExperienceDetails';
import { AchievementsScreen } from '../screens/AchievementsScreen';

export type MainScreen = 'Home' | 'Experiences'| 'Pet' | 'Map' | 'ExperienceDetails' | 'Achievements';

interface MainAppProps {
  onLogout?: () => void;
  onRequestPetCreation?: () => void;
}

export const MainApp: React.FC<MainAppProps> = ({ onLogout, onRequestPetCreation }) => {
  const [currentScreen, setCurrentScreen] = React.useState<MainScreen>('Home');

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Home':
        return <HomeScreen onLogout={onLogout} />;
      case 'Pet':
          return <PetScreen onRequestPetCreation={onRequestPetCreation} onOpenAchievements={() => setCurrentScreen('Achievements')} />;
      case 'Experiences':
        return <ExperiencesScreen />;
      case 'Achievements':
        return <AchievementsScreen />;
      case 'Map':
        return <MapScreen />;
      default:
        return <HomeScreen onLogout={onLogout} />;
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
          style={[styles.navButton, currentScreen === 'Home' && styles.navButtonActive]}
          onPress={() => setCurrentScreen('Home')}
        >
          <Ionicons 
            name={currentScreen === 'Home' ? 'home' : 'home-outline'} 
            size={24} 
            color={currentScreen === 'Home' ? '#007AFF' : '#999'} 
          />
          <Text style={[styles.navText, currentScreen === 'Home' && styles.navTextActive]}>
            Inicio
          </Text>
        </TouchableOpacity>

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
