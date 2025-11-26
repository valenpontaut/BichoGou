import { useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PetProvider } from './src/features/pet/context/PetContext';
import { ExperiencesCacheProvider } from './src/hooks/useExperiencesCache';
import { MusicProvider } from './src/contexts/MusicContext';
import { StatusBar } from 'expo-status-bar';
import { LoginScreen } from './src/screens/LoginScreen';
import { MainApp } from './src/navigation/MainApp';
import { PetCreationScreen } from './src/screens/PetCreationScreen';
import { AuthWrapper } from './src/shared/components/AuthWrapper';
import { useFonts } from 'expo-font';

type Screen = 'Login' | 'PetCreation' | 'MainApp';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('Login');
  const [startTutorialOnMain, setStartTutorialOnMain] = useState<boolean>(false);

  const [fontsLoaded] = useFonts({
    'PressStart2P': require('./assets/fonts/PressStart2P-Regular.ttf'),
    'Esoteric': require('./assets/fonts/Esoteric.ttf'),
    'Sarpanch-Regular': require('./assets/fonts/Sarpanch-Regular.ttf'),
    'Sarpanch-Bold': require('./assets/fonts/Sarpanch-Bold.ttf'),
    'Sarpanch-Black': require('./assets/fonts/Sarpanch-Black.ttf'),
    'Orbitron-Regular': require('./assets/fonts/Orbitron-Regular.ttf'),
    'Orbitron-SemiBold': require('./assets/fonts/Orbitron-SemiBold.ttf'),
    'Orbitron-Black': require('./assets/fonts/Orbitron-Black.ttf'),
  });

  if (!fontsLoaded) {
    return null;
  }

  const handleAuthStateChange = (isAuthenticated: boolean) => {
    if (isAuthenticated && currentScreen === 'Login') {
      setStartTutorialOnMain(false);
      setCurrentScreen('MainApp');
    } else if (!isAuthenticated && currentScreen !== 'Login') {
      setCurrentScreen('Login');
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Login':
        return (
          <LoginScreen
            onLogin={() => {
              setCurrentScreen('MainApp');
              setStartTutorialOnMain(false);
            }}
            onSignUp={() => setCurrentScreen('PetCreation')}
          />
        );
      case 'PetCreation':
        return (
          <PetCreationScreen
            onComplete={() => {
              setCurrentScreen('MainApp');
              setStartTutorialOnMain(true);
            }}
          />
        );
      case 'MainApp':
        return (
          <MainApp
            startTutorialOnMount={startTutorialOnMain}
            onLogout={() => {
              setStartTutorialOnMain(false);
              setCurrentScreen('Login');
            }}
            onRequestPetCreation={() => setCurrentScreen('PetCreation')}
          />
        );
      default:
        return (
          <LoginScreen
            onLogin={() => {
              setStartTutorialOnMain(false);
              setCurrentScreen('MainApp');
            }}
            onSignUp={() => setCurrentScreen('PetCreation')}
          />
        );
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PetProvider>
        <ExperiencesCacheProvider>
          <MusicProvider>
            <AuthWrapper onAuthStateChange={handleAuthStateChange}>
              <StatusBar />
              {renderScreen()}
            </AuthWrapper>
          </MusicProvider>
        </ExperiencesCacheProvider>
      </PetProvider>
    </GestureHandlerRootView>
  );
}

export default App;
