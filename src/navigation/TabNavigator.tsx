import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeScreen, PetScreen, ExperiencesScreen, ExperienceDetailsScreen, AchievementsScreen } from '../screens';
import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>(); // 👈 tipado

export const TabNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Pet" component={PetScreen} />
      <Stack.Screen name="Experiences" component={ExperiencesScreen} />
  <Stack.Screen name="Achievements" component={AchievementsScreen} />
      <Stack.Screen name="ExperienceDetails" component={ExperienceDetailsScreen} options={{ title: 'Detalle' }} />
    </Stack.Navigator>
  );
};
