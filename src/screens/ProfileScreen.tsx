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
  onSeeAllAchievements?: () => void;
  onOpenExperiencesCatalog?: () => void;
}

const PALETTE = {
  borderDark: '#0E3A11',
  borderLight: '#9BDC9B',
  textDark: '#163F1A',
  textDim: '#3E6B41',
  accent: '#35BC5B',
};

const PixelFrame: React.FC<{ style?: any; children?: React.ReactNode }> = ({ style, children }) => (
  <View style={[{ borderWidth: 2, borderColor: PALETTE.borderDark, backgroundColor: COLORS.secondaryBackground }, style]}>
    <View style={{ borderWidth: 2, borderColor: PALETTE.borderLight }}>{children}</View>
  </View>
);

const ExperienceThumbRow: React.FC<{
  item: Experience;
  onPress?: () => void;
}> = ({ item, onPress }) => (
  <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.rowThumbWrap}>
      {item.imageUri ? (
        <Image source={{ uri: item.imageUri }} style={styles.rowThumb} />
      ) : (
        <Ionicons name="image-outline" size={22} color={PALETTE.textDim} />
      )}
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
  onSeeAllAchievements,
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
            {hasMoreThan3(savedState) && !!onSeeAllSaved && (
              <PixelLinkButton
                label="Ver todas"
                iconOnly={seeAllVariant === 'icon'}
                onPress={onSeeAllSaved}
                testID="see-all-saved"
              />
            )}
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
              <PixelLinkButton
                label="Ver todas"
                iconOnly={seeAllVariant === 'icon'}
                onPress={onSeeAllCompleted}
                testID="see-all-completed"
              />
            )}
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
              {achievements.length === 0 && <Text style={styles.empty}>Empezá a sumar logros! Comenzá a explorar las experiencias disponibles <Text onPress={onOpenExperiencesCatalog} style={styles.link}>aquí</Text></Text>}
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
  container: { flex: 1, backgroundColor: COLORS.mainBackground },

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
    fontFamily: FONT_FAMILY.titles,
    fontSize: 20,
    fontWeight: '800',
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

  rowThumbWrap: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  rowThumb: { width: 28, height: 28, borderRadius: 4, resizeMode: 'cover' },
  link: { color: PALETTE.accent, textDecorationLine: 'underline', fontWeight: '800' },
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
    color: PALETTE.textDim,
    fontStyle: 'italic',
  },

});
