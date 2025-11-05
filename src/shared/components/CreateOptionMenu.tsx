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
              <Text style={styles.menuTitle}>¿Qué deseas crear?</Text>
              
              <TouchableOpacity
                style={styles.menuOption}
                onPress={handleSelectExperience}
                activeOpacity={0.7}
              >
                <View style={styles.menuOptionContent}>
                  <Ionicons name="sparkles" size={24} color={COLORS.primary} />
                  <View style={styles.menuOptionTextContainer}>
                    <Text style={styles.menuOptionTitle}>Experiencia</Text>
                    <Text style={styles.menuOptionSubtitle}>Comparte un momento especial</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.text} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuOption}
                onPress={handleSelectEvent}
                activeOpacity={0.7}
              >
                <View style={styles.menuOptionContent}>
                  <Ionicons name="calendar" size={24} color={COLORS.primary} />
                  <View style={styles.menuOptionTextContainer}>
                    <Text style={styles.menuOptionTitle}>Actividad</Text>
                    <Text style={styles.menuOptionSubtitle}>Crea un evento con fecha</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.text} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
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
    textAlign: 'center',
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    backgroundColor: COLORS.secondaryBackground,
    borderRadius: 12,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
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
  cancelButton: {
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  cancelText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
});
