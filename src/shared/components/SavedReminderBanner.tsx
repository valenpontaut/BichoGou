import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { PixelFrame } from '../../styles/PixelFrame';
import { THEME_COLORS, COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import { useTheme } from '../../features/pet/hooks/useTheme';
import type { ExperienceDoc } from '../../services/experiences';

type Props = {
  items: ExperienceDoc[];
  onOpen: (id: string) => void;
};

const ROTATE_MS = 3500;

const SavedReminderBanner: React.FC<Props> = ({ items, onOpen }) => {
  const [visible, setVisible] = useState(true);
  const [index, setIndex] = useState(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (!items || items.length === 0) return;
    const id = setInterval(() => {
      if (!mounted.current) return;
      setIndex(i => (i + 1) % Math.min(3, items.length));
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, [items]);

  if (!visible) return null;
  if (!items || items.length === 0) return null;

  const themeKey = useTheme();
  const theme = THEME_COLORS[themeKey] ?? THEME_COLORS.default;
  const shown = items.slice(0, 3)[index];

  return (
    <PixelFrame theme={themeKey as any} style={styles.frame} background>
      <View style={styles.row}>
        <TouchableOpacity onPress={() => onOpen(shown.id)} style={styles.left} activeOpacity={0.8}>
          {shown.thumbnailUrl ? (
            <Image source={{ uri: shown.thumbnailUrl }} style={styles.thumb} />
          ) : (
            <View style={[styles.thumb, { backgroundColor: theme.colorBackground }]} />
          )}
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.mainText }]}>No te olvides de esto</Text>
          <Text numberOfLines={2} style={[styles.itemTitle, { color: theme.text }]}>{shown.title}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity onPress={() => onOpen(shown.id)} style={[styles.openBtn, { backgroundColor: theme.primary }]}> 
            <Text style={styles.openText}>Ver</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setVisible(false)} style={styles.closeBtn}>
            <Text style={[styles.closeText, { color: theme.text }]}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </PixelFrame>
  );
};

const styles = StyleSheet.create({
  frame: {
    margin: SPACING.md,
    marginBottom: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  left: {
    width: 64,
    height: 64,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 4,
  },
  thumbPlaceholder: {
    backgroundColor: COLORS.colorBackground,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
  },
  itemTitle: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  actions: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  openBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginBottom: 6,
  },
  openText: {
    color: '#fff',
    fontFamily: FONT_FAMILY.boldText,
  },
  closeBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  closeText: {
    color: COLORS.text,
    fontSize: 14,
  },
});

export default SavedReminderBanner;
