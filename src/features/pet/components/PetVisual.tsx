import React, { useEffect, useState, useMemo } from 'react';
import { Image as RNImage, View, StyleSheet, Dimensions, ImageSourcePropType } from 'react-native';
import { Image as ExpoImage } from 'expo-image'
import { PetState } from '../types/pet.types';
import { spriteData, SpriteConfig } from '../types/pet-sprites';

const { width } = Dimensions.get('window');
const PET_SIZE = width * 0.6;

type PetVisualProps = {
  type: 'bear' | 'fox' | 'frog';
  state?: PetState;
};

const displayScale = 8;

const PetVisualComponent: React.FC<PetVisualProps> = ({ type, state }) => {
  const getSpriteConfig = (t: 'bear' | 'fox' | 'frog', state?: PetState): SpriteConfig => {
    const mood = state ? getMoodFromState(state) : 'neutral';
    if (spriteData[t] && (spriteData[t] as any)[mood]) return (spriteData[t] as any)[mood] as SpriteConfig;
    if (spriteData[t] && (spriteData[t] as any).neutral) return (spriteData[t] as any).neutral as SpriteConfig;
    return spriteData.bear.neutral as SpriteConfig;
  };
  const cfg = getSpriteConfig(type, state);

  const resolved = RNImage.resolveAssetSource(cfg.sheet);
  const sheetPixelWidth = resolved.width;
  const sheetPixelHeight = resolved.height;

  // calculos lógicos
  const originalGridWidth = cfg.frameWidth * cfg.cols;
  // filas estimadas en la grilla lógica
  const logicalRows = Math.ceil(cfg.frames / cfg.cols);
  const originalGridHeight = cfg.frameHeight * logicalRows;

  // factor de escalado que se aplicó a la hoja: por ejemplo si originalGridWidth=256 y sheetPixelWidth=2048 => sheetScale=8
  const sheetScaleX = sheetPixelWidth / originalGridWidth;
  const sheetScaleY = sheetPixelHeight / originalGridHeight;
  const sheetScale = (sheetScaleX + sheetScaleY) / 2;

  // sanity: preferir entero o alertar si no es entero
  if (!Number.isFinite(sheetScale) || sheetScale <= 0) {
    console.warn('sheetScale inválido', { sheetPixelWidth, sheetPixelHeight, originalGridWidth, originalGridHeight });
  } else if (Math.abs(Math.round(sheetScale) - sheetScale) > 0.001) {
    console.warn('sheetScale no es entero — asegurate de que el sprite sheet fue escalado por un entero.', { sheetScale });
  }

  // frame animation
  const [frame, setFrame] = useState(0);
  const intervalMs = Math.round(1000 / cfg.frameRate);
  useEffect(() => {
    const id = setInterval(() => setFrame(f => (f + 1) % cfg.frames), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, cfg.frames]);

  // calcular offsets en PIXELES de la imagen escalada
  const frameWidthScaled = Math.round(cfg.frameWidth * sheetScale);
  const frameHeightScaled = Math.round(cfg.frameHeight * sheetScale);

  const col = frame % cfg.cols;
  const row = Math.floor(frame / cfg.cols);

  const srcX = col * frameWidthScaled;
  const srcY = row * frameHeightScaled;

  // Tamaño que queremos ver en pantalla: usamos displayScale * tamaño lógico original.
  // Recomendado: displayScale == sheetScale (si pre-escalaste para el tamaño final). Si no coinciden, puede haber blur.
  const viewWidth = cfg.frameWidth * displayScale;
  const viewHeight = cfg.frameHeight * displayScale;

  // Para que la imagen interna (la hoja completa) muestre exactamente la porción,
  // la dejamos con su tamaño de píxeles reales (sheetPixelWidth x sheetPixelHeight)
  // y la desplazamos con transform: translateX/translateY negativos (en px).
  //
  // Si sheetScale === displayScale, entonces frameWidthScaled === viewWidth y todo queda alineado.
  //
  const imageStyle = {
    width: sheetPixelWidth,
    height: sheetPixelHeight,
    transform: [
      { translateX: -srcX },
      { translateY: -srcY },
    ] as any,
  };

  // Si querés forzar que la imagen use pixel-art nítido en web, podés agregar imageRendering:'pixelated' vía style,
  // pero en apps nativas, si pre-escalaste con filtro point, no hace falta.
  const containerStyle = {
    width: viewWidth,
    height: viewHeight,
    overflow: 'hidden' as const,
  };

  return (
    <View style={[styles.container]}>
      <View style={containerStyle}>
        <ExpoImage
          source={cfg.sheet}
          // importante: style con width/height en px (píxeles de la imagen)
          style={imageStyle}
          contentFit="cover"
          // cachePolicy, priority, etc. si necesitás
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: PET_SIZE,
    height: PET_SIZE,
  },
});

// Minimal sprite-only visual
export const PetVisual = React.memo(PetVisualComponent);

// moods:
// 'mad' - 'bored' - 'hungry' - 'sad' 
// 'neutral' - 'excited' - 'full' - 'happy'
function getMoodFromState(state: PetState) {
  const isMad = (
    (state.happiness < 20 ? 1 : 0 
    + state.satiety < 20 ? 1 : 0 
    + state.energy < 20 ? 1 : 0 ) > 1
  )

  if (isMad) return 'mad';
  
  const minValue = Math.min(state.happiness, state.energy, state.satiety);
  
  if (minValue > 60) {
    const maxValue = Math.max(state.happiness, state.energy, state.satiety);
    const highestStat = (
      maxValue == state.energy ? 'energy' :
      maxValue == state.satiety ? 'satiety' : 
      'happiness'
    )
    
    if (maxValue < 80) {
      return 'neutral';
    }

    switch (highestStat) {
      case 'energy': return 'excited';
      case 'satiety': return 'full';
      case 'happiness': return 'happy';
    }
  }
  
  const lowestStat = (
    minValue == state.energy ? 'energy' :
    minValue == state.satiety ? 'satiety' : 
    'happiness'
  )

  switch (lowestStat) {
    case 'energy': return 'bored';
    case 'satiety': return 'hungry';
    case 'happiness': return 'sad';
  }
}

