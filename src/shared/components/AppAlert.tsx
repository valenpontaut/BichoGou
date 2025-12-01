import React from 'react';
import { Modal, View, Text, StyleSheet } from 'react-native';
import { PixelFrame } from '../../styles/PixelFrame';
import { PixelButton } from './index';
import { FONT_FAMILY, FONT_SIZE, SPACING, THEME_COLORS } from '../../styles/theme';
import { useTheme } from '../../features/pet/hooks/useTheme';

export type AlertAction = {
  text: string;
  onPress: () => void;
}

type Props = {
  visible: boolean;
  title?: string;
  message?: string;
  onClose: () => void;
  themeKey?: keyof typeof THEME_COLORS;
  actions?: AlertAction[] | undefined;
};

const renderOptions = (actions: AlertAction[], themeKey: keyof typeof THEME_COLORS) => {
  return (
    <View style={styles.optionsRow}>
      {actions.map((action, index) => (
        <View style={styles.optionButton} key={index}>
          <PixelButton
            theme={themeKey}
            text={action.text}
            onPress={ () => {
              action.onPress();
            }}
            size="s"
          />
        </View>
      ))}
    </View>
  )
};

const AppAlert: React.FC<Props> = ({ visible, title = 'Aviso', message = '', onClose, themeKey, actions }) => {
  const themeHook = useTheme();
  const activeThemeKey: keyof typeof THEME_COLORS = (themeKey ?? themeHook) ?? 'default';
  const theme = THEME_COLORS[activeThemeKey] ?? THEME_COLORS.default;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <PixelFrame theme={activeThemeKey} background={true}>
          <View style={styles.container}>
            <Text style={[styles.title, { color: theme.mainText }]}>{title}</Text>
            <Text style={[styles.message, { color: theme.text }]}>{message}</Text>
            {actions ? (
              renderOptions(actions, activeThemeKey)
            ) : (
              <View style={styles.ctaRow}>
                <PixelButton theme={activeThemeKey} text="OK" onPress={onClose} size="s" />
              </View>
            )}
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
    alignItems: 'center',
  },
  optionsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap'
  },
  optionButton: {
    padding: SPACING.xs,
  }
});

export default AppAlert;
