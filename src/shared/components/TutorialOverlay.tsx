// src/shared/components/MainTutorialOverlay.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PixelButton } from './PixelButton';
import { THEME_COLORS, FONT_FAMILY, SPACING, FONT_SIZE } from '../../styles/theme';
import { useTheme } from '../../features/pet/hooks/useTheme';

interface MainTutorialOverlayProps {
  step: number;
  onSkip: () => void;
  onNext: () => void;
}

const getTutorialContent = (step: number) => {
  switch (step) {
    case 1:
      return {
        title: '¡Bienvenid@ a BichoGou!',
        text:
          'Te mostramos todo lo que podés hacer 🐾',
      };
    case 2:
      return {
        title: 'Explorá experiencias',
        text:
          'Encontra experiencias y descubri actividades que te salven el día',
      };
    case 3:
      return {
        title: 'Cuidá a tu bichogou',
        text:
          'Acá encontras a tu mascota. Salí a pasear para mantenerla feliz y subí de nivel para desbloquear items exclusivos',
      };
    case 4:
      return {
        title: 'Tu perfil ¡que facha!',
        text:
          'Encontra tus experiencias guardadas, las que ya completaste y tus logros. Además podés configurar tu perfil como más te guste',
      };
    default:
      return { title: '', text: '' };
  }
};

export const MainTutorialOverlay: React.FC<MainTutorialOverlayProps> = ({
  step,
  onSkip,
  onNext,
}) => {
  if (step <= 0) return null;
  
  const { title, text } = getTutorialContent(step);
  const nextLabel = step >= 4 ? 'Entendido' : 'Siguiente';
  const theme = useTheme();
  const COLORS = THEME_COLORS[theme];

  return (
    <View style={styles.tutorialOverlay}>
      <View style={[styles.tutorialCard,
        {backgroundColor: COLORS.colorBackground, borderColor: COLORS.borderDark}
      ]}>
        <Text style={styles.tutorialTitle}>{title}</Text>
        <Text style={styles.tutorialText}>{text}</Text>
        <View style={styles.tutorialButtonsRow}>
          <PixelButton
            theme={theme}
            text="Saltar"
            size={"s"}
            onPress={onSkip}
          />
          <PixelButton
            theme={theme}
            text={nextLabel}
            size={"s"}
            onPress={onNext}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tutorialOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    elevation: 9999,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl * 3.5,
  },
  tutorialCard: {
    borderRadius: 18,
    borderWidth: 2,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  tutorialTitle: {
    fontFamily: FONT_FAMILY.titles,
    fontSize: FONT_SIZE.Regular3,
    marginBottom: SPACING.sm,
    color: '#3c2b15',
    textAlign: 'center',
  },
  tutorialText: {
    fontFamily: FONT_FAMILY.regularText,
    fontSize: FONT_SIZE.Regular2,
    color: '#3c2b15',
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  tutorialButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
});
