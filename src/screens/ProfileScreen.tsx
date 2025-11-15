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
import { auth } from '../lib/firebase';
import { Ionicons } from '@expo/vector-icons';
import { Settings } from './SettingsScreen';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { PixelFrame } from '../styles/PixelFrame';
import { useTheme } from '../features/pet/hooks/useTheme';
import { PixelButton } from '../shared/components/PixelButton';
import { fetchSavedExperiencesForUser, fetchCompletedExperiencesForUser, fetchCompletedExperiencesMetaForUser } from '../services/experiences';

type Experience = { id: string; title: string; when?: string; imageUri?: string };
type Achievement = { id: string; title: string; xp: number; icon?: keyof typeof Ionicons.glyphMap };

const pickLatestIso = (arr?: string[]) => {
  if (!arr || arr.length === 0) return undefined;
  let best: string | undefined;
  let bestTs = -Infinity;
  for (const s of arr) {
    const t = Date.parse(s);
    if (!Number.isNaN(t) && t > bestTs) {
      bestTs = t; best = s;
    }
  }
  return best;
};

const timeAgoEs = (d?: Date) => {
  if (!d) return undefined;
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const days = Math.floor(h / 24);
  if (days > 30) return `hace ${Math.floor(days / 30)} mes(es)`;
  if (days >= 1) return `hace ${days} día(s)`;
  if (h >= 1) return `hace ${h} h`;
  if (m >= 1) return `hace ${m} min`;
  return 'hace segundos';
};

interface ProfileScreenProps {
  username?: string;
  saved?: Experience[];
  completed?: Experience[];
  achievements?: Achievement[];
  avatarSource?: ImageSourcePropType;
  settingsIconSource?: ImageSourcePropType;
  logoutIconSource?: ImageSourcePropType;
  seeAllVariant?: 'text' | 'icon';
  onLogout?: () => void;
  onOpenExperience?: (id: string) => void;
  onSeeAllSaved?: () => void;
  onSeeAllCompleted?: () => void;
  onOpenAchievements?: () => void;
  onOpenExperiencesCatalog?: () => void;
}

const ExperienceThumbRow: React.FC<{
  item: Experience;
  onPress?: () => void;
}> = ({ item, onPress }) => (
  <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.rowThumbWrap}>
      {item.imageUri ? (
        <Image source={{ uri: item.imageUri }} style={styles.rowThumb} />
      ) : (
        <Ionicons name="image-outline" size={22} color={COLORS.mainText} />
      )}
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
  </View>
);

const loadingGif = require('../../assets/loaders/paw.gif');

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  username = 'Tu Usuario',
  saved,
  completed,
  achievements = [],
  avatarSource = require('../../assets/pixel-arts/happy-face.png'),
  settingsIconSource = require('../../assets/pixel-arts/configuration.png'),
  logoutIconSource = require('../../assets/pixel-arts/logout.png'),
  seeAllVariant = 'text',
  onLogout,
  onOpenExperience,
  onSeeAllSaved,
  onSeeAllCompleted,
  onOpenAchievements,
  onOpenExperiencesCatalog,
}) => {
  const hasLoadedRef = React.useRef(false);
  const [savedState, setSavedState] = React.useState<Experience[]>(saved ?? []);
  const [completedState, setCompletedState] = React.useState<Experience[]>(completed ?? []);
  const [achievementsState, setAchievementsState] = React.useState<Achievement[]>(achievements ?? []);
  const [loading, setLoading] = React.useState(false);

  const top3 = <T,>(arr: T[]) => arr.slice(0, 3);
  const [showSettings, setShowSettings] = React.useState(false);
  const onOpenSettings = () => setShowSettings(true);
  const hasMoreThan3 = (arr?: any[]) => (Array.isArray(arr) ? arr.length > 3 : false);

  React.useEffect(() => {
    if (hasLoadedRef.current) return;

    const shouldLoadSaved = saved == null;
    const shouldLoadCompleted = completed == null;
    const shouldLoadAchievements = achievements == null;

    const user = auth.currentUser;
    if (!user || (!shouldLoadSaved && !shouldLoadCompleted && !shouldLoadAchievements)) return;

    hasLoadedRef.current = true;
    setLoading(true);

    (async () => {
      try {
        if (shouldLoadSaved) {
          const s = await fetchSavedExperiencesForUser(user.uid);
          const mapped = s.map(exp => ({
            id: exp.id,
            title: exp.title,
            imageUri: exp.thumbnailUrl || exp.photos?.[0],
          } as Experience));
          setSavedState(mapped);
        }

        if (shouldLoadCompleted) {
          const [docs, meta] = await Promise.all([
            fetchCompletedExperiencesForUser(user.uid),
            fetchCompletedExperiencesMetaForUser(user.uid),
          ]);
          console.log('Completed experiences meta:', meta);
          console.log('Completed experiences docs:', docs);
          const mapped = docs.map(it => {
            const latest = pickLatestIso(meta[it.id]);
            const when = latest ? timeAgoEs(new Date(latest)) : undefined;
            return { id: it.id, title: it.title, when };
          });
          setCompletedState(mapped);
        }

        if (shouldLoadAchievements) {
          setAchievementsState((achievements ?? []));
        }
      } catch (e) {
        console.error('Profile load error:', e);
      } finally {
        setLoading(false);
      }
    })();

  }, []);

  React.useEffect(() => { if (saved) setSavedState(saved); }, [saved]);
  React.useEffect(() => { if (completed) setCompletedState(completed); }, [completed]);
  // React.useEffect(() => { if (achievements) setAchievementsState(achievements); }, [achievements]);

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
              data={top3(savedState)}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <ExperienceThumbRow
                  item={item}
                  onPress={() => onOpenExperience?.(item.id)}
                />
              )}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.sep} />}
              ListEmptyComponent={
                loading ? (
                  <View style={styles.emptyLoadingContainer}>
                    <Image source={loadingGif} style={styles.loadingGif} />
                  </View>
                ) : (
                  <Text style={styles.empty}>
                    No tenés guardadas… aún! Revisa la lista de experiencias disponibles{' '}
                    <Text onPress={onOpenExperiencesCatalog} style={styles.link}>aquí</Text>
                  </Text>
                )
              } />

            {/* Ver todas (centrado) */}
            <View style={styles.centerRow}>
              {hasMoreThan3(savedState) && !!onSeeAllSaved && (
              <PixelButton
                  theme={useTheme()}
                  text="VER TODAS"
                  onPress={onSeeAllSaved}
                  />
              )}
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
              data={top3(completedState)}
              keyExtractor={(i) => i.id}
              renderItem={({ item }) => (
                <ExperienceThumbRow
                  item={item}
                  onPress={() => onOpenExperience?.(item.id)}
                />
              )}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.sep} />}
              ListEmptyComponent={
                loading ? (
                  <View style={styles.emptyLoadingContainer}>
                    <Image source={loadingGif} style={styles.loadingGif} />
                  </View>
                ) : (
                  <Text style={styles.empty}>
                    ¡Aún no hay salidas! Revisa la lista de experiencias disponibles <Text onPress={onOpenExperiencesCatalog} style={styles.link}>aquí</Text>
                  </Text>
                )
              } />

            {hasMoreThan3(completedState) && !!onSeeAllCompleted && (
            <View style={styles.centerRow}>
                <PixelButton
                  theme={useTheme()}
                  text="VER TODAS"
                  onPress={onSeeAllCompleted}
                  />
            </View>
            )}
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
              onPress={onOpenAchievements}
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
              {achievements.length === 0 && <Text style={styles.empty}>Empezá a sumar logros! Comenzá a explorar las experiencias disponibles <Text onPress={onOpenExperiencesCatalog} style={styles.link}>aquí</Text></Text>}
            </View>

            {hasMoreThan3(achievements) && !!onOpenAchievements && (
            <View style={styles.centerRow}>
              <PixelButton
                theme={useTheme()}
                text="Ver todos"
                onPress={onOpenAchievements}
              />
            </View>
            )}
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
    paddingTop: SPACING.sm,
    color: COLORS.mainText,
    fontFamily: FONT_FAMILY.titles,
    fontSize: FONT_SIZE.Regular1,
    textTransform: 'uppercase',
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', marginLeft: 4 },

  scroll: { padding: 16, paddingBottom: 110 },

  card: { 
    marginBottom: 20,
    height: 250,
  },
  cardInset: { padding: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  cardHeaderTitle: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { color: COLORS.mainText, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },

  seeAll: { flexDirection: 'row', alignItems: 'center' },
  seeAllText: { color: COLORS.mainText, fontWeight: '800' },

  centerRow: { 
    alignItems: 'center', 
    paddingBottom: 6 },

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

  rowThumbWrap: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  rowThumb: { width: 28, height: 28, borderRadius: 4, resizeMode: 'cover' },
  link: { color: COLORS.highlights, textDecorationLine: 'underline', fontWeight: '800' },
  emptyLoadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingGif: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
  emptyLoadingText: {
    color: COLORS.text,
    fontStyle: 'italic',
  },

});
