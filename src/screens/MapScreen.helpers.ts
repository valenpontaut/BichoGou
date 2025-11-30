import type { RefObject } from 'react';
import type MapView from 'react-native-maps';
import type { Region } from 'react-native-maps';

import type { ExperienceDoc } from '../services/experiences';

export const hasValidLocation = (experience: ExperienceDoc) => {
  const location = experience.location;

  if (!location) {
    return false;
  }

  const lat = location.lat ?? location.latitude;
  const long = location.long ?? location.longitude ?? location.lng;

  return (
    typeof lat === 'number' &&
    typeof long === 'number' &&
    !Number.isNaN(lat) &&
    !Number.isNaN(long) &&
    lat >= -90 &&
    lat <= 90 &&
    long >= -180 &&
    long <= 180
  );
};

export const normalizeLocation = (experience: ExperienceDoc): ExperienceDoc => {
  const location = experience.location!;

  return {
    ...experience,
    location: {
      name: location.name || '',
      lat: location.lat ?? location.latitude ?? 0,
      long: location.long ?? location.longitude ?? location.lng ?? 0,
    },
  } as ExperienceDoc;
};

export const getUserRegion = (userLocation: { latitude: number; longitude: number }): Region => ({
  latitude: userLocation.latitude,
  longitude: userLocation.longitude,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
});

export const getExperiencesRegion = (experiences: ExperienceDoc[]): Region | null => {
  if (experiences.length === 0) {
    return null;
  }

  const lats = experiences
    .map((exp) => exp.location?.lat)
    .filter((lat): lat is number => typeof lat === 'number');
  const longs = experiences
    .map((exp) => exp.location?.long)
    .filter((long): long is number => typeof long === 'number');

  if (lats.length === 0 || longs.length === 0) {
    return null;
  }

  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLong = Math.min(...longs);
  const maxLong = Math.max(...longs);

  const centerLat = (minLat + maxLat) / 2;
  const centerLong = (minLong + maxLong) / 2;

  const latDelta = Math.max((maxLat - minLat) * 1.5, 0.05);
  const longDelta = Math.max((maxLong - minLong) * 1.5, 0.05);

  return {
    latitude: centerLat,
    longitude: centerLong,
    latitudeDelta: latDelta,
    longitudeDelta: longDelta,
  };
};

type AnimateMapOptions = {
  duration?: number;
  maxAttempts?: number;
  intervalMs?: number;
  onSuccess?: () => void;
  onTimeout?: () => void;
};

export const animateMapToRegion = (
  mapRef: RefObject<MapView | null>,
  region: Region,
  {
    duration = 1500,
    maxAttempts = 10,
    intervalMs = 200,
    onSuccess,
    onTimeout,
  }: AnimateMapOptions = {}
) => {
  let attempts = 0;

  const attempt = (): 'success' | 'retry' | 'timeout' => {
    attempts += 1;

    const map = mapRef.current;
    if (!map) {
      return attempts >= maxAttempts ? 'timeout' : 'retry';
    }

    map.animateToRegion(region, duration);
    onSuccess?.();
    return 'success';
  };

  const firstAttempt = attempt();
  if (firstAttempt === 'success') {
    return;
  }

  if (firstAttempt === 'timeout') {
    onTimeout?.();
    return;
  }

  const timer = setInterval(() => {
    const result = attempt();

    if (result === 'success') {
      clearInterval(timer);
    } else if (result === 'timeout') {
      clearInterval(timer);
      onTimeout?.();
    }
  }, intervalMs);

  return () => clearInterval(timer);
};

export const zoomToUser = (
  mapRef: RefObject<MapView | null>,
  userLocation: { latitude: number; longitude: number },
  {
    onSuccess,
    onTimeout,
  }: Pick<AnimateMapOptions, 'onSuccess' | 'onTimeout'> = {}
) => {
  const userRegion = getUserRegion(userLocation);
  return {
    region: userRegion,
    cancelAnimation: animateMapToRegion(mapRef, userRegion, {
      onSuccess,
      onTimeout,
    }),
  };
};

export const zoomToExperiences = (
  mapRef: RefObject<MapView | null>,
  experiences: ExperienceDoc[],
  {
    onSuccess,
    onTimeout,
  }: Pick<AnimateMapOptions, 'onSuccess' | 'onTimeout'> = {}
) => {
  const experiencesRegion = getExperiencesRegion(experiences);
  return {
    region: experiencesRegion,
    cancelAnimation: experiencesRegion
      ? animateMapToRegion(mapRef, experiencesRegion, {
          onSuccess,
          onTimeout,
        })
      : undefined,
  };
};

