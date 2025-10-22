import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeScreen } from '../screens/HomeScreen';
import { PetScreen } from '../screens/PetScreen';
import { ExperiencesScreen } from '../screens/ExperiencesScreen';

const Stack = createStackNavigator();

export const TabNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Pet" component={PetScreen} />
      <Stack.Screen name="Experiences" component={ExperiencesScreen} />
    </Stack.Navigator>
  );
};
