import React, { useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native'; // 👈 AÑADIR
import { LoginScreen } from './src/screens/LoginScreen';
import { MainApp } from './src/navigation/MainApp';
import { PetCreationScreen} from './src/screens/PetCreationScreen';

type Screen = 'Login' | 'MainApp';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('Login');

  const renderScreen = () => {
    switch (currentScreen) {
      case 'Login':
        return <LoginScreen onLogin={() => setCurrentScreen('MainApp')} />;
      case 'MainApp':
        return <MainApp onLogout={() => setCurrentScreen('Login')} />;
      default:
        return <LoginScreen onLogin={() => setCurrentScreen('MainApp')} />;
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {renderScreen()}
      <StatusBar style="auto" />
    </GestureHandlerRootView>
  );
}

export default App;
