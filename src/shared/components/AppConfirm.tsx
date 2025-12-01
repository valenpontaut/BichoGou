import React from 'react';
import { Modal, View, Text, StyleSheet } from 'react-native';
import { PixelFrame } from '../../styles/PixelFrame';
import { PixelButton } from './index';
import { FONT_FAMILY, FONT_SIZE, SPACING, THEME_COLORS } from '../../styles/theme';
import { useTheme } from '../../features/pet/hooks/useTheme';

type Props = {
  visible: boolean;
  title?: string;
  message?: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmText?: string;
  cancelText?: string;
};

const AppConfirm: React.FC<Props> = ({
  visible,
  title = 'Confirmar',
  message = '',
  onCancel,
  onConfirm,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar'
}) => {
  const themeKey = useTheme();
  const theme = THEME_COLORS[themeKey] ?? THEME_COLORS.default;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <PixelFrame theme={themeKey} background={true}>
          <View style={styles.container}>
            <Text style={[styles.title, { color: theme.mainText }]}>{title}</Text>
            <Text style={[styles.message, { color: theme.text }]}>{message}</Text>
            <View style={styles.ctaRow}>
              <PixelButton theme={themeKey} text={cancelText} onPress={onCancel} size="s" />
              <PixelButton theme={themeKey} text={confirmText} onPress={onConfirm} size="s" />
            </View>
          </View>
        </PixelFrame>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  container: {
    width: '100%',
    padding: SPACING.md,
    alignItems: 'center',
  },
  title: {
    fontFamily: FONT_FAMILY.highlightedText,
    fontSize: FONT_SIZE.Regular2,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  message: {
    fontFamily: FONT_FAMILY.regularText,
    fontSize: FONT_SIZE.Regular3,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  ctaRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
});

export default AppConfirm;
