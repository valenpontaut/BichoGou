import { useState, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';

export const useMusicPlayer = (musicSource: any) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  useEffect(() => {
    return () => {
      // Limpiar cuando el componente se desmonta
      sound?.unloadAsync();
    };
  }, [sound]);

  // Listener para detectar cuando la música termina y reiniciarla
  useEffect(() => {
    if (!sound) return;

    const statusUpdate = (status: any) => {
      if (status.isLoaded && status.didJustFinish && isPlaying) {
        // Si la música terminó y debería estar reproduciéndose, reiniciarla
        sound.replayAsync().catch((error) => {
          console.error('Error al reiniciar música:', error);
          setIsPlaying(false);
        });
      }
    };

    sound.setOnPlaybackStatusUpdate(statusUpdate);

    return () => {
      sound.setOnPlaybackStatusUpdate(null);
    };
  }, [sound, isPlaying]);

  const playMusic = async () => {
    if (!musicSource) {
      console.warn('No hay fuente de música disponible');
      return;
    }

    try {
      // Configurar el modo de audio para que no se detenga con el silenciador
      await Audio.setAudioModeAsync({
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      if (sound) {
        // Si ya existe el sonido, asegurar que el loop esté activo y reproducir
        await sound.setIsLoopingAsync(true);
        await sound.playAsync();
        setIsPlaying(true);
      } else {
        // Cargar y reproducir nuevo sonido con loop activo
        const { sound: newSound } = await Audio.Sound.createAsync(
          musicSource,
          { shouldPlay: true, isLooping: true, volume: 0.5 }
        );
        setSound(newSound);
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error al reproducir música:', error);
      setIsPlaying(false);
    }
  };

  const stopMusic = async () => {
    try {
      if (sound) {
        await sound.pauseAsync();
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error al detener música:', error);
    }
  };

  const toggleMusic = async () => {
    if (isPlaying) {
      await stopMusic();
    } else {
      await playMusic();
    }
  };

  return {
    isPlaying,
    toggleMusic,
    playMusic,
    stopMusic,
  };
};

