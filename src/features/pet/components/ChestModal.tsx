import React, { ReactNode, useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  Image,
  StyleSheet,
  ViewStyle,
  ImageBackground,
  ImageSourcePropType,
  Dimensions,
  ScrollView,
} from 'react-native';
import { FONT_FAMILY } from '../../../styles/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  onOpenAchievements?: () => void;
  onBookmark?: () => void;
  AchievementsComponent?: React.ComponentType<any> | null;
  SavedComponent?: React.ComponentType<any> | null;
  cardStyle?: ViewStyle;
  backgroundImage?: ImageSourcePropType; // opcional sprite de madera/crate
  medalIcon?: any;
  bookmarkIcon?: any;
};

const { width: SCREEN_W } = Dimensions.get('window');

const DEFAULT_MEDAL = require('../../../../assets/buttons/medal.png');
const DEFAULT_BOOKMARK = require('../../../../assets/buttons/bookmark.png');

const ChestModal: React.FC<Props> = ({
  visible,
  onClose,
  onOpenAchievements,
  onBookmark,
  AchievementsComponent = null,
  SavedComponent = null,
  cardStyle,
  backgroundImage,
  medalIcon = DEFAULT_MEDAL,
  bookmarkIcon = DEFAULT_BOOKMARK,
}) => {
  const [activeTab, setActiveTab] = useState<'achievements' | 'saved'>('achievements');

  const Tab = ({ id, title, icon, active }: { id: 'achievements' | 'saved'; title: string; icon?: any; active: boolean }) => (
    <Pressable
      onPress={() => setActiveTab(id)}
      style={[styles.tab, active ? styles.tabActive : undefined]}
      android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
    >
      {icon && <Image source={icon} style={styles.tabIcon} />}
      <Text style={[styles.tabText, active ? styles.tabTextActive : undefined]}>{title}</Text>
    </Pressable>
  );

  const AchievementsPlaceholder = () => (
    <ScrollView contentContainerStyle={styles.placeholder}>
      <Text style={styles.placeholderTitle}>Logros</Text>
      <Text style={styles.placeholderText}>Componente de logros (pasa tu componente real vía AchievementsComponent).</Text>
    </ScrollView>
  );

  const SavedPlaceholder = () => (
    <ScrollView contentContainerStyle={styles.placeholder}>
      <Text style={styles.placeholderTitle}>Guardados</Text>
      <Text style={styles.placeholderText}>Items guardados aparecerán aquí.</Text>
    </ScrollView>
  );

  const ActiveInner = activeTab === 'achievements' ? (AchievementsComponent ?? AchievementsPlaceholder) : (SavedComponent ?? SavedPlaceholder);

  // If user passed a backgroundImage, use ImageBackground to render it; otherwise use plain styled view
  const CardInner = ({ children }: { children: ReactNode }) => {
    if (backgroundImage) {
      return (
        <ImageBackground source={backgroundImage} style={[styles.card, cardStyle]} imageStyle={{ borderRadius: 10 }}>
          {/* inset overlay to soften the image */}
          <View style={styles.cardOverlay} />
          {children}
        </ImageBackground>
      );
    }
    return <View style={[styles.card, cardStyle]}>{children}</View>;
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.center}>
        {/* outer crate border shadow */}
        <View style={styles.crateOuter}>
          <CardInner>
            {/* TOP: tabs bar placed visually as "pestañas" above content */}
            <View style={styles.topRow}>
              <View style={styles.tabsContainer}>
                <Tab id="achievements" title="Logros" icon={medalIcon} active={activeTab === 'achievements'} />
                <Tab id="saved" title="Guardados" icon={bookmarkIcon} active={activeTab === 'saved'} />
              </View>
              <Pressable onPress={onClose} style={styles.closeHit}>
                <Text style={styles.closeX}>✕</Text>
              </Pressable>
            </View>

            {/* body: emulate crate grid background + inner content area */}
            <View style={styles.body}>
              {/* top decorative label like "Crate" */}
              <View style={styles.crateTitleWrap}>
                <View style={styles.crateTitleBadge}>
                  <Text style={styles.crateTitleText}>Crate</Text>
                </View>
              </View>

              {/* grid / inner content card */}
              <View style={styles.innerPanel}>
                {/* optional decorative grid background: create cells by background color + border */}
                <View style={styles.grid}>
                  {/* Instead of rendering a full inventory grid here, we embed user's component inside a scrollable area */}
                  <View style={styles.innerContent}>
                    <ActiveInner />
                  </View>
                </View>
              </View>
            </View>
          </CardInner>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12 },

  // outer crate border (thick pixel-like border)
  crateOuter: {
    borderWidth: 6,
    borderColor: '#3d2b1a', // dark wood edge
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },

  // card area (content)
  card: {
    width: Math.min(SCREEN_W - 36, 420),
    backgroundColor: '#e6c89a', // light wooden panel
    paddingBottom: 8,
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },

  // top row with tabs and close
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 8,
  },
  tabsContainer: { flexDirection: 'row', alignItems: 'center'},

  // tab styles (look like small wooden tabs)
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#cfae81',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 2,
    borderColor: '#9b7a52',
    minWidth: 78,
    justifyContent: 'center',
    fontFamily: FONT_FAMILY.titles,
  },
  tabActive: {
    backgroundColor: '#f6d8a6',
    borderColor: '#b88f5f',
    transform: [{ translateY: -6 }], // lifted active tab (like a solapa)
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 6,
  },
  tabIcon: { width: 18, height: 18, marginRight: 6, resizeMode: 'contain' },
  tabText: { color: '#4b2f1a', fontWeight: '600' },
  tabTextActive: { color: '#3a230f', fontWeight: '800' },

  closeHit: { marginLeft: 8, padding: 6 },
  closeX: { fontSize: 16, color: '#3d2b1a', fontWeight: '700' },

  // body under tabs
  body: { paddingHorizontal: 12, paddingTop: 6 },

  // crate title badge centered above the inner panel
  crateTitleWrap: { alignItems: 'center', marginBottom: 6 },
  crateTitleBadge: {
    backgroundColor: '#b07a49',
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#6a4426',
  },
  crateTitleText: { color: '#fff7e6', fontWeight: '700' , fontFamily: FONT_FAMILY.titles,
  },

  // inner panel (the area with the grid cells)
  innerPanel: {
    backgroundColor: '#f3dcb6',
    borderRadius: 8,
    padding: 10,
    borderWidth: 2,
    borderColor: '#9b7a52',
  },

  // grid area
  grid: {
    backgroundColor: 'rgba(0,0,0,0.02)',
    padding: 4,
    borderRadius: 6,
  },

  // inner content area where user's component is rendered
  innerContent: {
    minHeight: 140,
    maxHeight: 360,
  },

  // placeholders
  placeholder: { paddingVertical: 18, alignItems: 'center' },
  placeholderTitle: { fontSize: 16, fontWeight: '700', color: '#4b2f1a', marginBottom: 6 },
  placeholderText: { color: '#4b2f1a', textAlign: 'center', paddingHorizontal: 6 },
});

export default ChestModal;
