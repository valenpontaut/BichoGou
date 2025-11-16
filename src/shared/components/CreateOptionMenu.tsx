import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import { PixelFrame } from '../../styles/PixelFrame';
import { useTheme } from '../../features/pet/hooks/useTheme';

interface CreateOptionMenuProps {
  visible: boolean;
  onClose: () => void;
  onSelectExperience: () => void;
  onSelectEvent: () => void;
}

export const CreateOptionMenu: React.FC<CreateOptionMenuProps> = ({
  visible,
  onClose,
  onSelectExperience,
  onSelectEvent,
}) => {
  const handleSelectExperience = () => {
    onSelectExperience();
    onClose();
  };

  const handleSelectEvent = () => {
    onSelectEvent();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={styles.menuContainer}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
              <Text style={styles.menuTitle}>¿Qué deseas crear?</Text>
              
              <TouchableOpacity
                onPress={handleSelectExperience}
                activeOpacity={0.7}
              >
                <PixelFrame
                  theme={useTheme()} 
                  style={styles.frame}
                  background={true}>
                    <View style={styles.menuOptionContent}>
                      <Ionicons name="sparkles" size={24} color={COLORS.text} />
                      <View style={styles.menuOptionTextContainer}>
                        <Text style={styles.menuOptionTitle}>Experiencia</Text>
                        <Text style={styles.menuOptionSubtitle}>Comparte un momento especial</Text>
                      </View>
                    </View>
                </PixelFrame>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSelectEvent}
                activeOpacity={0.7}
              >
                <PixelFrame
                  theme={useTheme()} 
                  style={styles.frame}
                  background={true}>
                  <View style={styles.menuOptionContent}>
                    <Ionicons name="calendar" size={24} color={COLORS.text} />
                    <View style={styles.menuOptionTextContainer}>
                      <Text style={styles.menuOptionTitle}>Actividad</Text>
                      <Text style={styles.menuOptionSubtitle}>Crea un evento con fecha</Text>
                    </View>
                  </View>
                </PixelFrame>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  menuContainer: {
    backgroundColor: COLORS.mainBackground,
    borderRadius: 16,
    padding: SPACING.lg,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  menuTitle: {
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    marginBottom: SPACING.lg,
    textAlign: 'left',
  },
  closeButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    zIndex: 1,
    padding: SPACING.xs,
  },
  frame: {
    marginBottom: SPACING.md,
  },
  menuOptionContent: {
    padding: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuOptionTextContainer: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  menuOptionTitle: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    marginBottom: 2,
  },
  menuOptionSubtitle: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
});
