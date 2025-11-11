import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ImageSourcePropType,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Settings } from './SettingsScreen';

type Experience = { id: string; title: string; when?: string };
type Achievement = { id: string; title: string; xp: number; icon?: keyof typeof Ionicons.glyphMap };

interface ProfileScreenProps {
  username?: string;
  saved?: Experience[];
  completed?: Experience[];
  achievements?: Achievement[];
  avatarSource?: ImageSourcePropType;
  settingsIconSource?: ImageSourcePropType;      // icono config propio
  logoutIconSource?: ImageSourcePropType;        // icono exit propio
  seeAllVariant?: 'text' | 'icon';               // 'text' (default) | 'icon'
  onLogout?: () => void;
  onOpenExperience?: (id: string) => void;
  onSeeAllSaved?: () => void;
  onSeeAllCompleted?: () => void;
  onSeeAllAchievements?: () => void;
}

const PALETTE = {
  bg: '#CFEFD0',
  panel: '#E9F9E6',
  borderDark: '#0E3A11',
  borderLight: '#9BDC9B',
  textDark: '#163F1A',
  textDim: '#3E6B41',
  accent: '#35BC5B',
};

const PixelFrame: React.FC<{ style?: any; children?: React.ReactNode }> = ({ style, children }) => (
  <View style={[{ borderWidth: 2, borderColor: PALETTE.borderDark, backgroundColor: PALETTE.panel }, style]}>
    <View style={{ borderWidth: 2, borderColor: PALETTE.borderLight }}>{children}</View>
  </View>
);

const PixelImageButton: React.FC<{
  source?: ImageSourcePropType;
  fallbackIcon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  size?: number;
  accessibilityLabel?: string;
}> = ({ source, fallbackIcon = 'settings-sharp', onPress, size = 22, accessibilityLabel }) => (
  <TouchableOpacity onPress={onPress} accessibilityLabel={accessibilityLabel} style={{ marginLeft: 8 }}>
    <PixelFrame>
      <View style={{ padding: 6, alignItems: 'center', justifyContent: 'center' }}>
        {source ? (
          <Image source={source} style={{ width: size, height: size, resizeMode: 'contain' }} />
        ) : (
          <Ionicons name={fallbackIcon} size={size} color={PALETTE.textDark} />
        )}
      </View>
    </PixelFrame>
  </TouchableOpacity>
);

const ExperienceRow: React.FC<{
  item: Experience;
  onPress?: () => void;
  icon: keyof typeof Ionicons.glyphMap;
}> = ({ item, onPress, icon }) => (
  <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.rowIconWrap}>
      <Ionicons name={icon} size={18} color={PALETTE.textDark} />
    </View>
    <View style={styles.rowTextWrap}>
      <Text style={styles.rowTitle} numberOfLines={1}>{item.title}</Text>
      {!!item.when && <Text style={styles.rowSub}>{item.when}</Text>}
    </View>
    <Ionicons name="chevron-forward" size={18} color={PALETTE.textDim} />
  </TouchableOpacity>
);

const SectionHeader: React.FC<{
  title: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  variant: 'text' | 'icon';
  onPress?: () => void;
}> = ({ title, leftIcon, variant, onPress }) => (
  <View style={styles.cardHeader}>
    <View style={styles.cardHeaderTitle}>
      {leftIcon && <Ionicons name={leftIcon} size={16} color={PALETTE.textDark} style={{ marginRight: 6 }} />}
      <Text style={styles.cardTitle}>{title}</Text>
    </View>

    {onPress && (
      variant === 'icon' ? (
        <TouchableOpacity onPress={onPress} accessibilityLabel={`Ver más de ${title}`}>
          <Ionicons name="ellipsis-horizontal" size={18} color={PALETTE.textDark} />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={onPress} accessibilityLabel={`Ver más de ${title}`} style={styles.seeAll}>
          <Text style={styles.seeAllText}>Ver más</Text>
          <Ionicons name="chevron-forward" size={16} color={PALETTE.textDark} />
        </TouchableOpacity>
      )
    )}
  </View>
);

const PixelLinkButton: React.FC<{
  label?: string;
  iconOnly?: boolean;
  onPress?: () => void;
  testID?: string;
}> = ({ label = 'Ver todas', iconOnly = false, onPress, testID }) => (
  <View style={styles.centerRow}>
    <TouchableOpacity onPress={onPress} testID={testID} activeOpacity={0.85}>
      <PixelFrame>
        <View style={styles.linkBtnInner}>
          {iconOnly ? (
            <Ionicons name="ellipsis-horizontal" size={16} color={PALETTE.textDark} />
          ) : (
            <View style={styles.linkBtnLabel}>
              <Text style={styles.linkBtnText}>{label}</Text>
              <Ionicons name="chevron-forward" size={14} color={PALETTE.textDark} />
            </View>
          )}
        </View>
      </PixelFrame>
    </TouchableOpacity>
  </View>
);

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  username = 'Tu Usuario',
  saved = [
    { id: 's1', title: 'Caminata por la Reserva', when: 'este finde' },
    { id: 's2', title: 'Café pet-friendly' },
    { id: 's3', title: 'Picnic en Bosques' },
    { id: 's4', title: 'Feria orgánica' },
  ],
  completed = [
    { id: 'c1', title: 'Plaza Saavedra', when: 'ayer' },
    { id: 'c2', title: 'Paseo Costanera', when: 'hace 1 semana' },
  ],
  achievements = [
    { id: 'a1', title: 'Explorador Verde I', xp: 80, icon: 'leaf' },
    { id: 'a2', title: 'Café Filtrado I', xp: 60, icon: 'cafe' },
    { id: 'a3', title: 'Ritmo en la Sangre', xp: 90, icon: 'musical-notes' },
    { id: 'a4', title: 'Gourmet Nómada', xp: 70, icon: 'fast-food' },
  ],
  avatarSource=require('../../assets/pixel-arts/happy-face.png'),
  settingsIconSource=require('../../assets/pixel-arts/configuration.png'),
  logoutIconSource=require('../../assets/pixel-arts/logout.png'),
  seeAllVariant = 'text',
  onLogout,
  onOpenExperience,
  onSeeAllSaved,
  onSeeAllCompleted,
  onSeeAllAchievements,
}) => {
  const top3 = <T,>(arr: T[]) => arr.slice(0, 3);

  const [showSettings, setShowSettings] = React.useState(false);

  const onOpenSettings = () => {
    setShowSettings(true);
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarWrap}>
          {avatarSource ? (
            <Image source={avatarSource} style={styles.avatarImg} />
          ) : (
            <Ionicons name="person" size={28} color={PALETTE.textDark} />
          )}
        </View>

        <Text style={styles.username} numberOfLines={1}>{username}</Text>

        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={onOpenSettings}
            accessibilityRole="button"
            accessibilityLabel="Configuración avanzada"
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Image style={styles.configImg} source={settingsIconSource} />
          </TouchableOpacity>

          {onLogout && (
            <TouchableOpacity
              onPress={onLogout}
              accessibilityRole="button"
              accessibilityLabel="Cerrar sesión"
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Image style={styles.exitImg} source={logoutIconSource} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Guardadas */}
        <PixelFrame style={styles.card}>
          <View style={styles.cardInset}>
            <SectionHeader
              title="Experiencias guardadas"
              leftIcon="bookmark"
              variant={seeAllVariant}
              onPress={onSeeAllSaved}
            />

            <FlatList
              data={top3(saved)}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <ExperienceRow
                  item={item}
                  icon="bookmarks"
                  onPress={() => onOpenExperience?.(item.id)}
                />
              )}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.sep} />}
              ListEmptyComponent={<Text style={styles.empty}>No tenés guardadas… aún 😉</Text>}
            />

            {/* Ver todas (centrado) */}
            <PixelLinkButton
              label="Ver todas"
              iconOnly={seeAllVariant === 'icon'}
              onPress={onSeeAllSaved}
              testID="see-all-saved"
            />
          </View>
        </PixelFrame>

        {/* Realizadas */}
        <PixelFrame style={styles.card}>
          <View style={styles.cardInset}>
            <SectionHeader
              title="Experiencias realizadas"
              leftIcon="checkmark-done"
              variant={seeAllVariant}
              onPress={onSeeAllCompleted}
            />

            <FlatList
              data={top3(completed)}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <ExperienceRow
                  item={item}
                  icon="paw"
                  onPress={() => onOpenExperience?.(item.id)}
                />
              )}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.sep} />}
              ListEmptyComponent={<Text style={styles.empty}>¡Aún no hay salidas!</Text>}
            />

            <PixelLinkButton
              label="Ver todas"
              iconOnly={seeAllVariant === 'icon'}
              onPress={onSeeAllCompleted}
              testID="see-all-completed"
            />
          </View>
        </PixelFrame>

        {/* Logros */}
        <PixelFrame style={styles.card}>
          <View style={styles.cardInset}>
            <SectionHeader
              title="Logros obtenidos"
              leftIcon="trophy"
              variant={seeAllVariant}
              onPress={onSeeAllAchievements}
            />

            <View style={styles.badgesWrap}>
              {top3(achievements).map((a) => (
                <PixelFrame key={a.id} style={styles.badge}>
                  <View style={styles.badgeInset}>
                    <Ionicons name={a.icon ?? 'star'} size={16} color={PALETTE.textDark} />
                    <Text style={styles.badgeTitle} numberOfLines={1}>{a.title}</Text>
                    <Text style={styles.badgeXP}>+{a.xp} XP</Text>
                  </View>
                </PixelFrame>
              ))}
              {achievements.length === 0 && <Text style={styles.empty}>Empezá a sumar logros 🏆</Text>}
            </View>

            <PixelLinkButton
              label="Ver todos"
              iconOnly={seeAllVariant === 'icon'}
              onPress={onSeeAllAchievements}
              testID="see-all-achievements"
            />
          </View>
        </PixelFrame>
      </ScrollView>
      <Settings
        onBack={() => setShowSettings(false)}
        visible={showSettings}
        onLogout={onLogout}
        />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: PALETTE.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderColor: PALETTE.borderDark,
  },
  avatarWrap: {
    width: 44, height: 44,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarImg: { width: 50, height: 50, resizeMode: 'cover' },
  configImg: { width: 70, height: 40, resizeMode: 'contain' },
  exitImg: { width: 40, height: 40, resizeMode: 'contain' },
  username: {
    flex: 1,
    marginLeft: 12,
    color: PALETTE.textDark,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', marginLeft: 4 },

  scroll: { padding: 16, paddingBottom: 110 },

  card: { marginBottom: 14 },
  cardInset: { padding: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  cardHeaderTitle: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { color: PALETTE.textDark, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },

  seeAll: { flexDirection: 'row', alignItems: 'center' },
  seeAllText: { color: PALETTE.textDark, fontWeight: '800' },

  centerRow: { alignItems: 'center', marginTop: 8 },
  linkBtnInner: { paddingVertical: 6, paddingHorizontal: 10 },
  linkBtnLabel: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  linkBtnText: { color: PALETTE.textDark, fontWeight: '800', textTransform: 'uppercase', fontSize: 12 },

  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  rowIconWrap: { width: 26, alignItems: 'center' },
  rowTextWrap: { flex: 1, marginLeft: 8 },
  rowTitle: { color: PALETTE.textDark, fontWeight: '700' },
  rowSub: { color: PALETTE.textDim, fontSize: 12, marginTop: 2 },
  sep: { height: 1, backgroundColor: PALETTE.borderLight, opacity: 0.6, marginVertical: 2 },

  badgesWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  badge: { width: '31.5%', marginRight: '2.75%', marginBottom: 10 },
  badgeInset: { paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center' },
  badgeTitle: { color: PALETTE.textDark, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  badgeXP: { color: PALETTE.accent, fontSize: 11, fontWeight: '800' },

  empty: { color: PALETTE.textDim, fontStyle: 'italic', marginTop: 4 },
});
