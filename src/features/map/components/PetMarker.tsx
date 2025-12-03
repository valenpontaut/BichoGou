import React from 'react';
import { View, Image, StyleSheet, ImageSourcePropType, Platform } from 'react-native';
import { Marker } from 'react-native-maps';
import { COLORS } from '../../../styles/theme';
import { PetRecord } from '../../pet/context/PetContext';

type Coordinates = {
  latitude: number;
  longitude: number;
};

type PetMarkerProps = {
  pet: PetRecord | undefined;
  userLocation: Coordinates | null;
  petImage: ImageSourcePropType | null;
};

export const PetMarker: React.FC<PetMarkerProps> = ({ pet, userLocation, petImage }) => {
  if (!userLocation || !pet) {
    return null;
  }

  return (
    <Marker
      coordinate={userLocation}
      title="Mi ubicación"
      description={pet.name || 'Mi mascota'}
    >
      <View style={styles.container}>
        {petImage && (
          <Image source={petImage} style={styles.image} resizeMode="contain" />
        )}
      </View>
    </Marker>
  );
};

const styles = StyleSheet.create({
  container: {
    width: Platform.OS === 'android' ? 32 : 50,
    height: Platform.OS === 'android' ? 32 : 50,
    borderRadius: Platform.OS === 'android' ? 16 : 25,
    backgroundColor: COLORS.mainBackground,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: Platform.OS === 'android' ? 2 : 3,
    borderColor: COLORS.primary,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
    padding: Platform.OS === 'android' ? 2 : 5,
    overflow: 'hidden',
  },
  image: {
    width: Platform.OS === 'android' ? 32 : 36,
    height: Platform.OS === 'android' ? 32 : 36,
  },
});


