import React, { useEffect, useState, useMemo } from 'react';
import { Image as RNImage, View, StyleSheet, Dimensions, ImageSourcePropType } from 'react-native';
import { Image as ExpoImage, ImageBackground } from 'expo-image'
import { usePet } from '../context/PetContext';
import { mapShopImageById } from '../../shop/shop';
import { PetState } from '../types/pet.types';
import { computeMoodFromStats } from '../petEffects';
import { spriteData, SpriteConfig } from '../types/pet-sprites';

const { width } = Dimensions.get('window');
const casaScreenWidth = width * 1;

const CASA_PET_RATIO = 0.65; 


const PET_SIZE = width * 0.6;

type PetVisualProps = {
  type: 'bear' | 'fox' | 'frog';
  state?: PetState;
};

const displayScale = 8;

const PetVisualComponent: React.FC<PetVisualProps> = ({ type, state }) => {
  const { pet } = usePet();
  // determine casa image based on equipped frame (fallback to first frame)
  const casaImage = useMemo(() => {
    const fallbackId = undefined;
    return mapShopImageById(pet?.equippedFrame ?? fallbackId);
  }, [pet?.equippedFrame]);
  const getSpriteConfig = (t: 'bear' | 'fox' | 'frog', state?: PetState): SpriteConfig => {
    const mood = state ? computeMoodFromStats(state) : 'neutral';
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

  // compute casa layout based on selected casa image
  const { casaScreenHeight, petViewportWidth, petViewportHeight } = useMemo(() => {
    try {
      const resolvedCasa = RNImage.resolveAssetSource(casaImage);
      const casaAspect = resolvedCasa.width / resolvedCasa.height || 1;
      const casaScreenHeight = casaScreenWidth / casaAspect;
      const petViewportWidth = casaScreenWidth * CASA_PET_RATIO;
      const petViewportHeight = casaScreenHeight * CASA_PET_RATIO;
      return { casaScreenHeight, petViewportWidth, petViewportHeight };
    } catch (e) {
      return { casaScreenHeight: casaScreenWidth * 0.6, petViewportWidth: casaScreenWidth * CASA_PET_RATIO, petViewportHeight: casaScreenWidth * 0.6 * CASA_PET_RATIO };
    }
  }, [casaImage]);

return (
  <View style={styles.container}>
    <ImageBackground
        source={casaImage}
      style={{
        width: casaScreenWidth,
          height: casaScreenHeight,
        justifyContent: 'center',
        alignItems: 'center',
      }}
      resizeMode="contain" // o "stretch" si querés forzar tamaño
    >
      {/* Aquí va el sprite dentro de un viewport */}
      <View
        style={{
          width: petViewportWidth,
          height: petViewportHeight,
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
          borderRadius: 6,
        }}
      >
        <View style={containerStyle}>
          <ExpoImage
            source={cfg.sheet}
            style={imageStyle}
            contentFit="cover"
          />
        </View>
      </View>
    </ImageBackground>
  </View>
);}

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

// Mood is computed centrally in petEffects.computeMoodFromStats