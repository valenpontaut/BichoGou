import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../screens/HomeScreen';
import { PetScreen } from '../screens/PetScreen';
import { ExperiencesScreen } from '../screens/ExperiencesScreen';
import { ExperienceDetails } from '../shared/components/ExperienceDetails';

export type MainScreen = 'Home' | 'Experiences'| 'Pet' | 'ExperienceDetails';

interface MainAppProps {
  onLogout?: () => void;
  onRequestPetCreation?: () => void;
}

export const MainApp: React.FC<MainAppProps> = ({ onLogout, onRequestPetCreation }) => {
  const [currentScreen, setCurrentScreen] = React.useState<MainScreen>('Home');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const openDetails = (id: string) => {
    setSelectedId(id);
    setCurrentScreen('ExperienceDetails');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Home':
        return <HomeScreen onLogout={onLogout} />;
      case 'Pet':
          return <PetScreen onRequestPetCreation={onRequestPetCreation} />;
      case 'Experiences':
        return <ExperiencesScreen onOpenDetails={openDetails}/>;
      case 'ExperienceDetails':
        return selectedId ? (
          <ExperienceDetails id={selectedId} onBack={() => setCurrentScreen('Experiences')} />
        ) : (
          <Text style={{ padding: 20 }}>No hay detalle para mostrar</Text>
        );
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
            name={currentScreen === 'Experiences' ? 'list' : 'list-outline'} 
            size={24} 
            color={currentScreen === 'Experiences' ? '#007AFF' : '#999'} 
          />
          <Text style={[styles.navText, currentScreen === 'Experiences' && styles.navTextActive]}>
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
    paddingBottom: 10,
    paddingTop: 5,
    height: 60,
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
