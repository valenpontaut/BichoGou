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

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer> {/* 👈 ENVOLVER TODO */}
        {currentScreen === 'Login' ? (
          <LoginScreen onLogin={() => setCurrentScreen('MainApp')} />
        ) : (
          <MainApp onLogout={() => setCurrentScreen('Login')} />
        )}
      </NavigationContainer>
      <StatusBar style="auto" />
    </GestureHandlerRootView>
  );
}

export default App;
