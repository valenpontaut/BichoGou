import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Image, FlatList, Platform, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PixelFrame } from '../../styles/PixelFrame';
import { THEME_COLORS, COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import { useTheme } from '../../features/pet/hooks/useTheme';
import { PixelButton } from './PixelButton';
import type { ExperienceDoc } from '../../services/experiences';

type Props = {
  visible: boolean;
  items?: ExperienceDoc[];
  loading?: boolean;
  onOpen: (id: string) => void;
  onClose: () => void;
  onSeeAllSaved?: () => void;
  onOpenExperiencesCatalog?: () => void;
};

const BAR_HEIGHT = 260;

const ExperienceThumbRow: React.FC<{ item: { id: string; title: string; description?: string; imageUri?: string }; onPress?: () => void }> = ({ item, onPress }) => {
  const themeKey = useTheme();
  const theme = THEME_COLORS[themeKey] ?? THEME_COLORS.default;
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.rowThumbWrap}>
        {item.imageUri ? (
          <Image source={{ uri: item.imageUri }} style={styles.rowThumb} />
        ) : (
          <Ionicons name="image-outline" size={22} color={theme.mainText} />
        )}
      </View>
      <View style={styles.rowTextWrap}>
        <Text style={[styles.rowTitle, { color: theme.mainText }]} numberOfLines={1}>{item.title}</Text>
        {!!item.description && <Text style={[styles.rowDescription, { color: theme.text }]} numberOfLines={1}>{item.description}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={18} color={theme.text} />
    </TouchableOpacity>
  );
};

const SectionHeader: React.FC<{ styles: any; title: string; leftIcon?: any; onPress?: () => void }> = ({ styles: s, title, leftIcon }) => {
  const themeKey = useTheme();
  const theme = THEME_COLORS[themeKey] ?? THEME_COLORS.default;
  return (
    <View style={s.cardHeader}>
      <View style={s.cardHeaderTitle}>
        {leftIcon && <Ionicons name={leftIcon} size={16} color={theme.mainText} style={{ marginRight: 6 }} />}
        <Text style={[s.cardTitle, { color: theme.mainText }]}>{title}</Text>
      </View>
    </View>
  );
};

const SavedReminderModal: React.FC<Props> = ({ visible, items = [], loading, onOpen, onClose, onSeeAllSaved, onOpenExperiencesCatalog }) => {
  const themeKey = useTheme();
  const theme = THEME_COLORS[themeKey] ?? THEME_COLORS.default;
  const [mounted, setMounted] = useState(visible);
  const translateY = useRef(new Animated.Value(visible ? 0 : -BAR_HEIGHT)).current;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(translateY, { toValue: 0, duration: 300, useNativeDriver: true }).start();
      return;
    }
    if (mounted) {
      Animated.timing(translateY, { toValue: -BAR_HEIGHT, duration: 250, useNativeDriver: true }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible]);

  if (!mounted) return null;

  const top3 = <T,>(arr: T[]) => arr.slice(0, 3);

  return (
    <Modal visible={mounted} animationType="none" transparent>
      <View style={styles.backdrop} />
      <Animated.View style={[styles.animatedContainer, { transform: [{ translateY }] }]} pointerEvents="box-none">
        {/* Single-frame variant for modal to avoid double-border visual */}
        <View style={[styles.singleFrame, { borderColor: theme.borderDark }]}>
          <View style={[styles.singleFrameInner, { backgroundColor: theme.colorBackground }]}>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} accessibilityLabel="Cerrar modal">
              <Ionicons name="close" size={18} color={theme.mainText} />
            </TouchableOpacity>
            <SectionHeader styles={styles} title="Experiencias guardadas" leftIcon="bookmark" />

            <FlatList
              data={top3(items)}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <ExperienceThumbRow
                  item={{ id: item.id, title: item.title, description: item.description, imageUri: (item as any).thumbnailUrl || (item as any).photos?.[0] }}
                  onPress={() => onOpen(item.id)}
                />
              )}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={[styles.sep, { backgroundColor: theme.borderLight }]} />}
              ListEmptyComponent={
                loading ? (
                  <View style={styles.emptyLoadingContainer}>
                    <Image source={require('../../../assets/loaders/paw.gif')} style={styles.loadingGif} />
                  </View>
                ) : (
                  <Text style={[styles.empty, { color: theme.text }]}> 
                    No tenés guardadas… aún! Revisa la lista de experiencias disponibles{' '}
                    <Text onPress={onOpenExperiencesCatalog} style={[styles.link, { color: theme.highlights }]}>aquí</Text>
                  </Text>
                )
              }
            />

            {items.length > 3 && !!onSeeAllSaved && (
              <View style={styles.centerRow}>
                <PixelButton
                  theme={themeKey as any}
                  size={"s"}
                  text="VER TODAS"
                  onPress={() => { onSeeAllSaved(); }}
                />
              </View>
            )}

          </View>
        </View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  animatedContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    paddingTop: Platform.OS === 'ios' ? 34 : 18,
    zIndex: 1000,
    alignItems: 'center',
  },
  card: { marginBottom: 20, width: '100%', paddingHorizontal: SPACING.md },
  cardInset: { padding: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  cardHeaderTitle: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { color: COLORS.mainText, fontFamily: FONT_FAMILY.highlightedText, fontSize: 15, textTransform: 'uppercase' },

  centerRow: { alignItems: 'center', paddingTop: 15 },

  emptyLoadingContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  loadingGif: { width: 50, height: 50, resizeMode: 'contain' },

  empty: { color: COLORS.text, marginTop: 4, fontFamily: FONT_FAMILY.regularText, fontSize: 12 },
  link: { color: COLORS.highlights, textDecorationLine: 'underline', fontFamily: FONT_FAMILY.boldText },

  // row styles (same as ProfileScreen)
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8 },
  rowThumbWrap: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  rowThumb: { width: 28, height: 28, borderRadius: 4, resizeMode: 'cover' },
  rowTextWrap: { flex: 1, marginLeft: 8 },
  rowTitle: { color: COLORS.mainText, fontFamily: FONT_FAMILY.boldText, fontSize: FONT_SIZE.Regular2 },
  rowDescription: { color: COLORS.text, paddingTop: 5, fontFamily: FONT_FAMILY.regularText, fontSize: FONT_SIZE.Regular3, paddingRight: 10 },
  sep: { height: 1, backgroundColor: COLORS.borderLight, opacity: 0.6, marginVertical: 2 },
  singleFrame: { borderWidth: 3, borderColor: COLORS.borderDark, width: '100%', paddingHorizontal: 0 },
singleFrameInner: { 
  padding: 16,         
  backgroundColor: COLORS.colorBackground,
} ,
closeBtn: { position: 'absolute', right: 8, top: 8, zIndex: 10, padding: 6 },
});

export default SavedReminderModal;