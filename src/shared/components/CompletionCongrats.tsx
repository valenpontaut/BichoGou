import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING, THEME_COLORS } from '../../styles/theme';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../features/pet/hooks/useTheme';

type Props = {
  visible: boolean;
  onClose: () => void;
  awardedXp?: number;
  newUserXp?: number;
  pet?: { name?: string; type?: string; happiness?: number; xp?: number } | null;
  experienceTitle?: string;
  awardedCoins?: number;
};

const PET_IMAGES = {
  frog: require('../../../assets/sapito/face.png'),
  fox: require('../../../assets/zorrito/face.png'),
  bear: require('../../../assets/osito/face.png'),
}

const COIN_IMAGE = require('../../../assets/stats/coin.png');

export const CompletionCongrats: React.FC<Props> = ({ visible, onClose, awardedXp = 0, newUserXp, pet, experienceTitle, awardedCoins }) => {
  const theme = useTheme(); 
  const theme_colors = THEME_COLORS[theme];
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme_colors.colorBackground }]}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={24} color={COLORS.mainText} />
          </TouchableOpacity>
          <Ionicons name="star" size={48} color={COLORS.highlights} />
          <Text style={[styles.title, { color: theme_colors.colorText }]}>¡Felicitaciones!</Text>
          {experienceTitle ? <Text style={styles.subtitle}>Completaste: {experienceTitle}</Text> : null}
          <Text style={[styles.points, { color: theme_colors.primary }]}>+{awardedXp} XP</Text>
          {typeof awardedCoins === 'number' && awardedCoins > 0 ? (
            <View style={styles.coinsRow}>
              <Text style={[styles.coins, { color: '#fdc33b' }]}>+{awardedCoins}</Text>
              <Image source={COIN_IMAGE} style={styles.coinIcon} resizeMode="contain" />
            </View>
          ) : null}
          {typeof newUserXp === 'number' ? (
            <Text style={styles.total}>Total: {newUserXp} XP</Text>
          ) : null}

          {pet ? (
            <View style={styles.petRow}>
              {theme === 'default' ?
              <View style={[styles.petImagePlaceholder, { backgroundColor: COLORS.mainBackground }]}>
                <Ionicons name="paw" size={36} color={COLORS.primary} />
              </View> :
              <View style={[styles.petImagePlaceholder, { backgroundColor: COLORS.mainBackground }]}>
                <Image
                  source={pet.type ? PET_IMAGES[pet.type as keyof typeof PET_IMAGES] : PET_IMAGES.frog}
                  style={{ width: 64, height: 64 }}
                  resizeMode="contain"
                />
              </View>}
              <View>
                <Text style={styles.petName}>{pet.name ?? 'Tu mascota'}</Text>
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: SPACING.md },
  card: { width: '90%', maxWidth: 420, padding: SPACING.lg, borderRadius: 12, alignItems: 'center' },
  title: { fontFamily: FONT_FAMILY.highlightedText, fontSize: FONT_SIZE.Title2, marginTop: SPACING.sm },
  subtitle: { color: COLORS.text, fontFamily: FONT_FAMILY.regularText, marginTop: SPACING.sm },
  points: { 
    fontSize: 36, 
    fontFamily: FONT_FAMILY.boldText, 
    marginTop: SPACING.md,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  coinsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: SPACING.xs },
  coins: { 
    fontSize: 28, 
    fontFamily: FONT_FAMILY.boldText,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  coinIcon: { width: 32, height: 32 },
  total: { marginTop: SPACING.sm, color: COLORS.mainText, fontFamily: FONT_FAMILY.regularText },
  petRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginTop: SPACING.md },
  petImagePlaceholder: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.lightShadow, justifyContent: 'center', alignItems: 'center' },
  petName: { fontFamily: FONT_FAMILY.boldText, color: COLORS.mainText },
  petStat: { color: COLORS.text },
  closeBtn: { 
    position: 'absolute', 
    top: SPACING.sm, 
    right: SPACING.sm, 
    padding: SPACING.xs,
    zIndex: 10,
  },
});

export default CompletionCongrats;
