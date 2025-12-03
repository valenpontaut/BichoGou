import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useAchievements } from '../../features/achievements/useAchievements';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import { PixelFrame } from '../../styles/PixelFrame';
import { Ionicons } from '@expo/vector-icons';
import { PixelButton } from '../../shared/components/PixelButton';
import { useTheme } from '../../features/pet/hooks/useTheme';

type Props = {
  onSeeAll?: () => void;
  onOpenExperiencesCatalog?: () => void;
};

export const AchievementsOverview: React.FC<Props> = ({ onSeeAll, onOpenExperiencesCatalog }) => {
  const { items, loading } = useAchievements();
  const theme = useTheme();

  const unlocked = items.filter((a) => a.unlocked);
  const top3 = unlocked.slice(0, 3);

  return (
    <PixelFrame theme={theme} style={styles.card} background>
      <View style={styles.cardInset}>
        <View style={styles.headerRow}>
          <Ionicons name="trophy" size={16} color={COLORS.mainText} style={{ marginRight: 6 }} /><Text style={styles.title}>Logros obtenidos</Text>
        </View>

        {loading ? (
          <Text style={styles.loadingText}>Cargando logros…</Text>
        ) : top3.length === 0 ? (
          <Text style={styles.empty}>
            ¡Empezá a sumar logros! Explorá las experiencias disponibles <Text onPress={onOpenExperiencesCatalog} style={styles.link}>aquí</Text>
          </Text>
        ) : (
          <View style={styles.itemsWrap}>
            {top3.map((a) => (
              <View key={a.id} style={styles.item}>
                <View style={styles.imageWrap}>
                  {a.imageUri && (
                    <Image source={a.imageUri} style={styles.image} />
                  )}
                </View>
                <Text style={styles.itemTitle} numberOfLines={2}>
                  {a.title}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.buttonRow}>
          <PixelButton
            theme={theme}
            size={"s"}
            text="VER TODOS"
            onPress={onSeeAll}
          />
        </View>
      </View>
    </PixelFrame>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 20,
    minHeight: 150,
  },
  cardInset: {
    padding: SPACING.sm,
  },
  headerRow: {
    marginBottom: SPACING.sm,
    flexDirection: 'row', alignItems: 'center',

  },
  title: {
    color: COLORS.mainText,
    fontFamily: FONT_FAMILY.highlightedText,
    fontSize: 15,
    textTransform: 'uppercase',
  },
  itemsWrap: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  item: {
    flex: 1,
    alignItems: 'center',
  },
  imageWrap: {
    width: 64,
    height: 64,
    marginBottom: 4,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  itemTitle: {
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText,
    fontSize: 10,
    textAlign: 'center',
  },
  empty: {
    fontFamily: FONT_FAMILY.regularText,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  loadingText: {
    fontFamily: FONT_FAMILY.regularText,
    fontSize: FONT_SIZE.Regular3,
    color: COLORS.text,
    fontStyle: 'italic',
  },
  buttonRow: {
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  link: { color: COLORS.primary, textDecorationLine: 'underline', fontFamily: FONT_FAMILY.boldText },

});
