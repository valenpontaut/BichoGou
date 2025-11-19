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
import styles from './Pet.styles';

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
      <Text style={styles.crateTitleText}>Logros</Text>
      <Text style={styles.placeholderText}>Componente de logros</Text>
    </ScrollView>
  );

  const SavedPlaceholder = () => (
    <ScrollView contentContainerStyle={styles.placeholder}>
      <Text style={styles.crateTitleText}>Guardados</Text>
      <Text style={styles.placeholderText}>Items guardados aparecerán aquí.</Text>
    </ScrollView>
  );

  const ActiveInner = activeTab === 'achievements' ? (AchievementsComponent ?? AchievementsPlaceholder) : (SavedComponent ?? SavedPlaceholder);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.modalCenter}>
        {/* outer crate border shadow */}
        <View style={styles.crateOuter}>
          <View style={[styles.card, cardStyle]}>
            {/* TOP: tabs bar placed visually as "pestañas" above content */}
            <View style={styles.topRow}>
              <Text style={styles.title}>Cofre</Text>
              <Pressable onPress={onClose} style={styles.closeHit}>
                <Text style={styles.closeX}>✕</Text>
              </Pressable>
            </View>
            <View style={styles.tabsRow}>
              <View style={styles.tabsContainer}>
                <Tab id="achievements" title="Logros" icon={medalIcon} active={activeTab === 'achievements'} />
                <Tab id="saved" title="Guardados" icon={bookmarkIcon} active={activeTab === 'saved'} />
              </View>
            </View>

            {/* body: emulate crate grid background + inner content area */}
            <View style={styles.body}>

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
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ChestModal;
