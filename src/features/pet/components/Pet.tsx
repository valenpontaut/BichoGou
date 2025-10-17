import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { usePetState } from '../hooks/usePetState';
import { PetVisual } from './PetVisual';

export const Pet: React.FC = () => {
  const { petState, currentAction, handleTap, handleLongPress } = usePetState();
  
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const feedbackOpacity = useSharedValue(0);

  // Animación cuando se hace tap
  useEffect(() => {
    if (currentAction === 'tap') {
      scale.value = withSequence(
        withSpring(1.2, { damping: 2 }),
        withSpring(1, { damping: 8 })
      );
      
      rotation.value = withSequence(
        withTiming(-10, { duration: 100 }),
        withTiming(10, { duration: 100 }),
        withTiming(0, { duration: 100 })
      );

      // Mostrar feedback
      feedbackOpacity.value = withSequence(
        withTiming(1, { duration: 200 }),
        withTiming(0, { duration: 800 })
      );
    }
  }, [currentAction]);

  // Animación cuando se hace long press
  useEffect(() => {
    if (currentAction === 'longPress') {
      scale.value = withSequence(
        withSpring(1.4, { damping: 2 }),
        withSpring(1, { damping: 5 })
      );

      // Mostrar feedback
      feedbackOpacity.value = withSequence(
        withTiming(1, { duration: 200 }),
        withTiming(0, { duration: 1500 })
      );
    }
  }, [currentAction]);

  // Gesto de tap
  const tapGesture = Gesture.Tap()
    .onEnd(() => {
      runOnJS(handleTap)();
    });

  // Gesto de long press
  const longPressGesture = Gesture.LongPress()
    .minDuration(500)
    .onEnd(() => {
      runOnJS(handleLongPress)();
    });

  // Combinar gestos
  const composedGesture = Gesture.Exclusive(longPressGesture, tapGesture);

  // Estilo animado para el feedback
  const feedbackStyle = useAnimatedStyle(() => ({
    opacity: feedbackOpacity.value,
  }));

  // Obtener el texto de feedback según la acción
  const getFeedbackText = () => {
    if (currentAction === 'tap') return '❤️ ¡Me gusta!';
    if (currentAction === 'longPress') return '🎉 ¡Woohoo!';
    return '';
  };

  return (
    <View style={styles.container}>
      {/* Estadísticas */}
      <View style={styles.statsContainer}>
        <View style={styles.statBar}>
          <Text style={styles.statLabel}>😊 Felicidad</Text>
          <View style={styles.barBackground}>
            <View style={[styles.barFill, { width: `${petState.happiness}%` }]} />
          </View>
          <Text style={styles.statValue}>{petState.happiness}%</Text>
        </View>
        
        <View style={styles.statBar}>
          <Text style={styles.statLabel}>⚡ Energía</Text>
          <View style={styles.barBackground}>
            <View style={[styles.barFill, { width: `${petState.energy}%`, backgroundColor: '#FFD700' }]} />
          </View>
          <Text style={styles.statValue}>{petState.energy}%</Text>
        </View>
      </View>

      {/* Mascota con gestos */}
      <GestureDetector gesture={composedGesture}>
        <View style={styles.petContainer}>
          <PetVisual mood={petState.mood} scale={scale} rotation={rotation} />
          
          {/* Feedback visual */}
          <Animated.View style={[styles.feedback, feedbackStyle]}>
            <Text style={styles.feedbackText}>{getFeedbackText()}</Text>
          </Animated.View>
        </View>
      </GestureDetector>

      {/* Instrucciones */}
      <View style={styles.instructions}>
        <Text style={styles.instructionText}>👆 Tap para jugar</Text>
        <Text style={styles.instructionText}>👆 Mantén presionado para acariciar</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F8FF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  statsContainer: {
    width: '100%',
    maxWidth: 350,
    marginBottom: 40,
  },
  statBar: {
    marginBottom: 15,
  },
  statLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
    color: '#333',
  },
  barBackground: {
    width: '100%',
    height: 20,
    backgroundColor: '#E0E0E0',
    borderRadius: 10,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#FF69B4',
    borderRadius: 10,
  },
  statValue: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    textAlign: 'right',
  },
  petContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 40,
  },
  feedback: {
    position: 'absolute',
    top: -40,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  feedbackText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  instructions: {
    marginTop: 40,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    marginVertical: 5,
  },
});

