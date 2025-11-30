import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { ProfileScreen, CompletedExperiencesScreen, SavedExperiencesScreen, PetScreen, ExperiencesScreen, ExperienceDetailsScreen, AchievementsScreen } from '../screens';
import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

export const TabNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="CompletedExperiences" component={CompletedExperiencesScreen} />
      <Stack.Screen name="Pet" component={PetScreen} />
      <Stack.Screen name="Experiences" component={ExperiencesScreen} />
      <Stack.Screen name="Achievements" component={AchievementsScreen} />
      <Stack.Screen name="ExperienceDetails" component={ExperienceDetailsScreen} options={{ title: 'Detalle' }} />
      <Stack.Screen name="SavedExperiencesScreen" component={SavedExperiencesScreen} options={{ title: 'Guardados' }} />
    </Stack.Navigator>
  );
};
