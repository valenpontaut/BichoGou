import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  visible: boolean;
  onClose: () => void;
  awardedPoints?: number;
  newUserPoints?: number;
  pet?: { name?: string; type?: string; happiness?: number } | null;
  experienceTitle?: string;
};

export const CompletionCongrats: React.FC<Props> = ({ visible, onClose, awardedPoints = 0, newUserPoints, pet, experienceTitle }) => {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Ionicons name="star" size={48} color={COLORS.highlights} />
          <Text style={styles.title}>¡Felicitaciones!</Text>
          {experienceTitle ? <Text style={styles.subtitle}>Completaste: {experienceTitle}</Text> : null}
          <Text style={styles.points}>+{awardedPoints} puntos</Text>
          {typeof newUserPoints === 'number' ? (
            <Text style={styles.total}>Total: {newUserPoints} puntos</Text>
          ) : null}

          {pet ? (
            <View style={styles.petRow}>
              <View style={styles.petImagePlaceholder}>
                <Ionicons name="paw" size={36} color={COLORS.primary} />
              </View>
              <View>
                <Text style={styles.petName}>{pet.name ?? 'Tu mascota'}</Text>
                <Text style={styles.petStat}>Felicidad: {pet.happiness ?? 0}%</Text>
              </View>
            </View>
          ) : null}

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: SPACING.md },
  card: { width: '90%', maxWidth: 420, backgroundColor: COLORS.secondaryBackground, padding: SPACING.lg, borderRadius: 12, alignItems: 'center' },
  title: { fontFamily: FONT_FAMILY.highlightedText, fontSize: FONT_SIZE.Title2, color: COLORS.mainText, marginTop: SPACING.sm },
  subtitle: { color: COLORS.text, fontFamily: FONT_FAMILY.regularText, marginTop: SPACING.sm },
  points: { fontSize: 36, fontFamily: FONT_FAMILY.boldText, color: COLORS.highlights, marginTop: SPACING.md },
  total: { marginTop: SPACING.sm, color: COLORS.mainText, fontFamily: FONT_FAMILY.regularText },
  petRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginTop: SPACING.md },
  petImagePlaceholder: { width: 72, height: 72, borderRadius: 12, backgroundColor: COLORS.lightShadow, justifyContent: 'center', alignItems: 'center' },
  petName: { fontFamily: FONT_FAMILY.boldText, color: COLORS.mainText },
  petStat: { color: COLORS.text },
  closeBtn: { marginTop: SPACING.md, backgroundColor: COLORS.primary, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
  closeText: { color: COLORS.mainBackground, fontFamily: FONT_FAMILY.highlightedText },
});

export default CompletionCongrats;
