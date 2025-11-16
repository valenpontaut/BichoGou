import React from 'react';
import { View, Text, Modal, Pressable, Image, StyleSheet, ViewStyle } from 'react-native';

type Props = {
  visible: boolean;
  onClose: () => void;
  onOpenAchievements: () => void;
  onBookmark: () => void;
  // style opcional para ajustar la card (por ejemplo width)
  cardStyle?: ViewStyle;
  /** Rutas por defecto para los iconos — si querés override las pasás como props */
  medalIcon?: any;
  bookmarkIcon?: any;
};

const ChestModal: React.FC<Props> = ({
  visible,
  onClose,
  onOpenAchievements,
  onBookmark,
  cardStyle,
  medalIcon = require('../../../../assets/buttons/medal.png'),
  bookmarkIcon = require('../../../../assets/buttons/bookmark.png'),
}) => {
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      {/* backdrop: presionar aquí cierra */}
      <Pressable style={styles.backdrop} onPress={onClose} />

      {/* card centrada */}
      <View style={styles.centered}>
        <View style={[styles.card, cardStyle]}>
          <View style={styles.header}>
            <Text style={styles.title}>Menú</Text>
            <Pressable onPress={onClose} hitSlop={8} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          <View style={styles.body}>
            <Pressable style={styles.option} onPress={onOpenAchievements}>
              <Image source={medalIcon} style={styles.icon} />
              <Text style={styles.optionText}>Logros</Text>
            </Pressable>

            <Pressable style={styles.option} onPress={onBookmark}>
              <Image source={bookmarkIcon} style={styles.icon} />
              <Text style={styles.optionText}>Guardados</Text>
            </Pressable>

            {/* Agregá más opciones aquí si las necesitás */}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '86%',
    maxWidth: 360,
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 16, fontWeight: '600' },
  closeBtn: { padding: 6 },
  closeText: { fontSize: 18, lineHeight: 18 },
  body: { marginTop: 12 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 8,
  },
  icon: { width: 40, height: 40, marginRight: 12, resizeMode: 'contain' },
  optionText: { fontSize: 15 },
});

export default ChestModal;
