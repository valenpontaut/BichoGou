import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { Audio } from 'expo-av';

// Archivo de música retro estilo Pokemon
let backgroundMusic: any = null;
try {
  backgroundMusic = require('../../assets/music/retro-game-music.wav');
} catch {
  console.warn('Música de fondo no encontrada. Agrega el archivo en assets/music/retro-game-music.wav');
}

type MusicContextType = {
  isPlaying: boolean;
  toggleMusic: () => Promise<void>;
  playMusic: () => Promise<void>;
  stopMusic: () => Promise<void>;
};

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export const MusicProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);

  // Limpiar cuando el componente se desmonta
  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync();
    };
  }, []);

  // Listener para detectar cuando la música termina y reiniciarla
  useEffect(() => {
    const sound = soundRef.current;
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
  }, [isPlaying]);

  const playMusic = async () => {
    if (!backgroundMusic) {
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

      if (soundRef.current) {
        // Verificar si el sonido está cargado
        const status = await soundRef.current.getStatusAsync();
        if (status.isLoaded) {
          // Si está cargado, reproducir
          await soundRef.current.setIsLoopingAsync(true);
          await soundRef.current.playAsync();
          setIsPlaying(true);
        } else {
          // Si no está cargado, descargar y crear uno nuevo
          soundRef.current = null;
          const { sound: newSound } = await Audio.Sound.createAsync(
            backgroundMusic,
            { shouldPlay: true, isLooping: true, volume: 0.5 }
          );
          soundRef.current = newSound;
          setIsPlaying(true);
        }
      } else {
        // Cargar y reproducir nuevo sonido con loop activo
        const { sound: newSound } = await Audio.Sound.createAsync(
          backgroundMusic,
          { shouldPlay: true, isLooping: true, volume: 0.5 }
        );
        soundRef.current = newSound;
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error al reproducir música:', error);
      setIsPlaying(false);
    }
  };

  const stopMusic = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.pauseAsync();
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error al detener música:', error);
    }
  };

  const toggleMusic = async () => {
    if (isPlaying) {
      console.log('Deteniendo música');
      await stopMusic();
    } else {
      await playMusic();
    }
  };

  const value = {
    isPlaying,
    toggleMusic,
    playMusic,
    stopMusic,
  };

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
};

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (context === undefined) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
};

