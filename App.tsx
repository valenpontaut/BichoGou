import React, { useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PetProvider } from './src/features/pet/context/PetContext';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native'; // 👈 AÑADIR
import { LoginScreen } from './src/screens/LoginScreen';
import { MainApp } from './src/navigation/MainApp';
import { PetCreationScreen} from './src/screens/PetCreationScreen';

type Screen = 'Login' | 'PetCreation' | 'MainApp';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('Login');

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Login':
        // onSignUp -> ir a pantalla de creación de mascota
        return (
          <LoginScreen
            onLogin={() => setCurrentScreen('MainApp')}
            onSignUp={() => setCurrentScreen('PetCreation')}
          />
        );
      case 'PetCreation':
        return (
          <PetCreationScreen
            onComplete={() => setCurrentScreen('MainApp')}
          />
        );
      case 'MainApp':
        return <MainApp onLogout={() => setCurrentScreen('Login')} onRequestPetCreation={() => setCurrentScreen('PetCreation')} />;
      default:
        return (
          <LoginScreen
            onLogin={() => setCurrentScreen('MainApp')}
            onSignUp={() => setCurrentScreen('PetCreation')}
          />
        );
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PetProvider>
        {renderScreen()}
        <StatusBar style="auto" />
      </PetProvider>
    </GestureHandlerRootView>
  );
}

export default App;