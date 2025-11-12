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
import { COLORS } from '../styles/theme';
import { PixelFrame } from '../styles/PixelFrame';
import { useTheme } from '../features/pet/hooks/useTheme';
import { PixelButton } from '../shared/components/PixelButton';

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

const PixelImageButton: React.FC<{
  source?: ImageSourcePropType;
  fallbackIcon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  size?: number;
  accessibilityLabel?: string;
}> = ({ source, fallbackIcon = 'settings-sharp', onPress, size = 22, accessibilityLabel }) => (
  <TouchableOpacity onPress={onPress} accessibilityLabel={accessibilityLabel} style={{ marginLeft: 8 }}>
    <PixelFrame theme={useTheme()}>
      <View style={{ padding: 6, alignItems: 'center', justifyContent: 'center' }}>
        {source ? (
          <Image source={source} style={{ width: size, height: size, resizeMode: 'contain' }} />
        ) : (
          <Ionicons name={fallbackIcon} size={size} color={COLORS.mainText} />
        )}
      </View>
    </PixelFrame>
  </TouchableOpacity>
);

const ExperienceRow: React.FC<{
  styles: any;
  item: Experience;
  onPress?: () => void;
  icon: keyof typeof Ionicons.glyphMap;
}> = ({ styles, item, onPress, icon }) => (
  <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.rowIconWrap}>
      <Ionicons name={icon} size={18} color={COLORS.mainText} />
    </View>
    <View style={styles.rowTextWrap}>
      <Text style={styles.rowTitle} numberOfLines={1}>{item.title}</Text>
      {!!item.when && <Text style={styles.rowSub}>{item.when}</Text>}
    </View>
    <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
  </TouchableOpacity>
);

const SectionHeader: React.FC<{
  styles: any;
  title: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  variant: 'text' | 'icon';
  onPress?: () => void;
}> = ({ styles, title, leftIcon, variant, onPress }) => (
  <View style={styles.cardHeader}>
    <View style={styles.cardHeaderTitle}>
      {leftIcon && <Ionicons name={leftIcon} size={16} color={COLORS.mainText} style={{ marginRight: 6 }} />}
      <Text style={styles.cardTitle}>{title}</Text>
    </View>

    {onPress && (
      variant === 'icon' ? (
        <TouchableOpacity onPress={onPress} accessibilityLabel={`Ver más de ${title}`}>
          <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.mainText} />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={onPress} accessibilityLabel={`Ver más de ${title}`} style={styles.seeAll}>
          <Text style={styles.seeAllText}>Ver más</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.mainText} />
        </TouchableOpacity>
      )
    )}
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
            <Ionicons name="person" size={28} color={COLORS.mainText} />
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
        <PixelFrame theme={useTheme()} style={styles.card}>
          <View style={styles.cardInset}>
            <SectionHeader
              styles={styles}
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
                  styles={styles}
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
            <View style={styles.centerRow}>
              <PixelButton
                theme={useTheme()}
                text="VER TODAS"
                onPress={onSeeAllSaved}
              />
            </View>
          </View>
        </PixelFrame>

        {/* Realizadas */}
        <PixelFrame theme={useTheme()} style={styles.card}>
          <View style={styles.cardInset}>
            <SectionHeader
              styles={styles}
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
                  styles={styles}
                  item={item}
                  icon="paw"
                  onPress={() => onOpenExperience?.(item.id)}
                />
              )}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.sep} />}
              ListEmptyComponent={<Text style={styles.empty}>¡Aún no hay salidas!</Text>}
            />

            <View style={styles.centerRow}>
              <PixelButton
                theme={useTheme()}
                text="VER TODAS"
                onPress={onSeeAllCompleted}
              />
            </View>
          </View>
        </PixelFrame>

        {/* Logros */}
        <PixelFrame theme={useTheme()} style={styles.card}>
          <View style={styles.cardInset}>
            <SectionHeader
              styles={styles}
              title="Logros obtenidos"
              leftIcon="trophy"
              variant={seeAllVariant}
              onPress={onSeeAllAchievements}
            />

            <View style={styles.badgesWrap}>
              {top3(achievements).map((a) => (
                <PixelFrame theme={useTheme()} key={a.id} style={styles.badge}>
                  <View style={styles.badgeInset}>
                    <Ionicons name={a.icon ?? 'star'} size={16} color={COLORS.mainText} />
                    <Text style={styles.badgeTitle} numberOfLines={1}>{a.title}</Text>
                    <Text style={styles.badgeXP}>+{a.xp} XP</Text>
                  </View>
                </PixelFrame>
              ))}
              {achievements.length === 0 && <Text style={styles.empty}>Empezá a sumar logros 🏆</Text>}
            </View>

            <View style={styles.centerRow}>
              <PixelButton
                theme={useTheme()}
                text="Ver todos"
                onPress={onSeeAllAchievements}
              />
            </View>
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
  container: { flex: 1, backgroundColor: COLORS.mainBackground },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderColor: COLORS.borderDark,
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
    color: COLORS.mainText,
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
  cardTitle: { color: COLORS.mainText, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },

  seeAll: { flexDirection: 'row', alignItems: 'center' },
  seeAllText: { color: COLORS.mainText, fontWeight: '800' },

  centerRow: { alignItems: 'center', marginTop: 8 },

  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  rowIconWrap: { width: 26, alignItems: 'center' },
  rowTextWrap: { flex: 1, marginLeft: 8 },
  rowTitle: { color: COLORS.mainText, fontWeight: '700' },
  rowSub: { color: COLORS.text, fontSize: 12, marginTop: 2 },
  sep: { height: 1, backgroundColor: COLORS.borderLight, opacity: 0.6, marginVertical: 2 },

  badgesWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  badge: { width: '31.5%', marginRight: '2.75%', marginBottom: 10 },
  badgeInset: { paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center' },
  badgeTitle: { color: COLORS.mainText, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  badgeXP: { color: COLORS.highlights, fontSize: 11, fontWeight: '800' },

  empty: { color: COLORS.text, fontStyle: 'italic', marginTop: 4 },
});
