import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';

type Props = {
  visible: boolean;
  onConfirm: (coords: { lat: number; long: number }) => void;
  onCancel: () => void;
};

export const LocationPickerModal: React.FC<Props> = ({ visible, onConfirm, onCancel }) => {
  const mapRef = useRef<MapView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [region, setRegion] = useState<Region>({
    latitude: -34.6037,
    longitude: -58.3816,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  useEffect(() => {
    if (!visible) return;

    let cancelled = false;

    const fetchLocation = async () => {
      setLoading(true);
      setError(null);
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('No se pudo obtener tu ubicación. Podés mover el mapa manualmente.');
          setLoading(false);
          return;
        }

        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (cancelled) return;

        const initialRegion: Region = {
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        };

        setRegion(initialRegion);

        // Hacer un pequeño zoom animado cuando el mapa esté listo
        if (mapRef.current) {
          mapRef.current.animateToRegion(initialRegion, 800);
        }
      } catch (e) {
        console.log('LocationPickerModal - error obteniendo ubicación', e);
        setError('No se pudo obtener tu ubicación. Podés mover el mapa manualmente.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchLocation();

    return () => {
      cancelled = true;
    };
  }, [visible]);

  if (!visible) return null;

  const handleConfirm = () => {
    // Usamos siempre el centro del mapa como ubicación seleccionada
    onConfirm({ lat: region.latitude, long: region.longitude });
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <Text style={styles.title}>Elegí la ubicación</Text>
        <Text style={styles.subtitle}>
          Mové el mapa: el marcador del centro indica dónde se va a guardar la experiencia.
        </Text>

        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            style={styles.map}
            initialRegion={region}
            region={region}
            onRegionChangeComplete={(r) => setRegion(r)}
          />

          {/* Pin fijo en el centro de la vista, el mapa se mueve por debajo */}
          <View pointerEvents="none" style={styles.centerPin}>
            <View style={styles.centerPinOuter}>
              <View style={styles.centerPinInner} />
            </View>
          </View>

          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Buscando tu ubicación...</Text>
            </View>
          )}
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <View style={styles.buttonsRow}>
          <TouchableOpacity onPress={onCancel} style={styles.secondaryButton}>
            <Text style={styles.secondaryText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleConfirm} style={styles.primaryButton}>
            <Text style={styles.primaryText}>Usar esta ubicación</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  container: {
    width: '90%',
    maxWidth: 420,
    backgroundColor: COLORS.mainBackground,
    borderRadius: 16,
    padding: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.titles,
    color: COLORS.mainText,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: SPACING.xs,
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    textAlign: 'center',
  },
  mapContainer: {
    marginTop: SPACING.md,
    borderRadius: 12,
    overflow: 'hidden',
    height: 260,
    backgroundColor: COLORS.colorBackground,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  centerPin: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -12 }, { translateY: -24 }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPinOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.mainBackground,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  centerPinInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  loadingText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainBackground,
  },
  errorText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.alert,
    textAlign: 'center',
  },
  buttonsRow: {
    marginTop: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderDark,
    alignItems: 'center',
  },
  secondaryText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  primaryButton: {
    flex: 1,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  primaryText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainBackground,
  },
});


