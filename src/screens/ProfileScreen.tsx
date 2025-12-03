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
import { AchievementsOverview } from '../shared/components/AchievementsOverview';
import { fetchSavedExperiencesForUser, fetchCompletedExperiencesForUser, fetchCompletedExperiencesMetaForUser, fetchExperiences } from '../services/experiences';
import { getCurrentUser, User } from '../services/user';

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
  createdPosts?: Experience[];
  avatarSource?: ImageSourcePropType;
  settingsIconSource?: ImageSourcePropType;
  logoutIconSource?: ImageSourcePropType;
  seeAllVariant?: 'text' | 'icon';
  onLogout?: () => void;
  onOpenExperience?: (id: string) => void;
  onSeeAllSaved?: () => void;
  onSeeAllCompleted?: () => void;
  onSeeAllCreated?: () => void;
  onOpenAchievements?: () => void;
  onOpenExperiencesCatalog?: () => void;
  onClosePreferences?: () => void;
  showPreferences?: boolean,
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
  username = 'Tu Perfil',
  saved,
  completed,
  achievements = [],
  createdPosts,
  avatarSource = require('../../assets/pixel-arts/happy-face.png'),
  settingsIconSource = require('../../assets/pixel-arts/configuration.png'),
  logoutIconSource = require('../../assets/pixel-arts/logout.png'),
  seeAllVariant = 'text',
  onLogout,
  onOpenExperience,
  onSeeAllSaved,
  onSeeAllCompleted,
  onSeeAllCreated,
  onOpenAchievements,
  onOpenExperiencesCatalog,
  onClosePreferences,
  showPreferences,
}) => {
  const hasLoadedRef = React.useRef(false);
  const [savedState, setSavedState] = React.useState<Experience[]>(saved ?? []);
  const [completedState, setCompletedState] = React.useState<Experience[]>(completed ?? []);
  const [achievementsState, setAchievementsState] = React.useState<Achievement[]>(achievements ?? []);
  const [loading, setLoading] = React.useState(false);

  const [hostRole, setHostRole] = React.useState(false);
  const [createdPostsState, setCreatedPostsState] = React.useState<Experience[]>(createdPosts ?? []);

  const top3 = <T,>(arr: T[]) => arr.slice(0, 3);
  const [settingsVisible, setSettingsVisible] = React.useState(false);
  const onOpenSettings = () => setSettingsVisible(true);

  // Abrir modal de settings automáticamente si showSettings es true
  React.useEffect(() => {
    if (showPreferences) {
      setSettingsVisible(true);
    }
  }, [showPreferences]);
  const hasMoreThan3 = (arr?: any[]) => (Array.isArray(arr) ? arr.length > 3 : false);

  React.useEffect(() => {
    if (hasLoadedRef.current) return;

    const shouldLoadSaved = saved == null;
    const shouldLoadCompleted = completed == null;
    const shouldLoadAchievements = achievements == null;
    const shouldLoadCreatedPosts = createdPosts == null;

    const user = auth.currentUser;
    if (!user || (!shouldLoadSaved && !shouldLoadCompleted && !shouldLoadAchievements && !shouldLoadCreatedPosts)) return;

    hasLoadedRef.current = true;
    setLoading(true);

    (async () => {
      const userData = await getCurrentUser();
      setHostRole(userData?.hostRole?.enabled ?? false);
    })();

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
        
          const mapped = docs
            .slice()
            .sort((a, b) => {
              const latestA = pickLatestIso(meta[a.id]);
              const latestB = pickLatestIso(meta[b.id]);
              const tA = latestA ? Date.parse(latestA) : 0;
              const tB = latestB ? Date.parse(latestB) : 0;
              return tB - tA;
            })
            .map(it => {
              const latest = pickLatestIso(meta[it.id]);
              const when = latest ? timeAgoEs(new Date(latest)) : undefined;
              return {
                id: it.id,
                title: it.title,
                imageUri: it.thumbnailUrl || it.photos?.[0],
                when,
              } as Experience;
            });
        
          setCompletedState(mapped);
        }

        if (shouldLoadAchievements) {
          setAchievementsState((achievements ?? []));
        }

        if (shouldLoadCreatedPosts) {
          const s = await fetchExperiences(user.uid);
          const mapped = s.map(exp => ({
            id: exp.id,
            title: exp.title,
            imageUri: exp.thumbnailUrl || exp.photos?.[0],
          } as Experience));
          setCreatedPostsState(mapped);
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
  React.useEffect(() => { if (createdPosts) setCreatedPostsState(createdPosts); }, [createdPosts]);
  

  const theme = useTheme();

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
        <PixelFrame theme={theme} style={styles.card} background>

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
                    No tenés guardadas… aún! Revisa la lista de experiencias disponibles {' '}
                    <Text onPress={onOpenExperiencesCatalog} style={styles.link}>aquí</Text>
                  </Text>
                )
              } />

            {hasMoreThan3(savedState) && !!onSeeAllSaved && (
            <View style={styles.centerRow}>
              <PixelButton
                  theme={theme}
                  size={"s"}
                  text="VER TODAS"
                  onPress={onSeeAllSaved}
                  />
            </View>
          )}
          </View>
        </PixelFrame>

        {/* Realizadas */}
        <PixelFrame theme={theme} style={styles.card} background>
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
                    ¡Aún no hay salidas! Revisa la lista de experiencias disponibles {' '}
                    <Text onPress={onOpenExperiencesCatalog} style={styles.link}>aquí</Text>
                  </Text>
                )
              } />

            {hasMoreThan3(completedState) && !!onSeeAllCompleted && (
            <View style={styles.centerRow}>
                <PixelButton
                  theme={theme}
                  size={"s"}
                  text="VER TODAS"
                  onPress={onSeeAllCompleted}
                  />
            </View>
            )}
          </View>
        </PixelFrame>

        <AchievementsOverview onSeeAll={onOpenAchievements} onOpenExperiencesCatalog={onOpenExperiencesCatalog}/>

        {/* Creadas */}
        {hostRole && (
          <PixelFrame theme={theme} style={styles.card} background>

            <View style={styles.cardInset}>
              <SectionHeader
                styles={styles}
                title="Experiencias creadas"
                leftIcon="add-circle"
                variant={seeAllVariant}
                onPress={onSeeAllCreated}
              />

              <FlatList
                data={top3(createdPostsState)}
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
                      No tenés creadas aún! Ve a {' '}
                      <Text onPress={onOpenExperiencesCatalog} style={styles.link}>Experiencias</Text>
                      {' '} y dale al boton '+' para empezar a recomendar
                    </Text>
                  )
                } />

              {hasMoreThan3(createdPostsState) && !!onSeeAllCreated && (
              <View style={styles.centerRow}>
                <PixelButton
                    theme={theme}
                    size={"s"}
                    text="VER TODAS"
                    onPress={onSeeAllCreated}
                    />
              </View>
            )}
            </View>
          </PixelFrame>
        )}

      </ScrollView>
      <Settings
        onBack={() => {
          setSettingsVisible(false);
          onClosePreferences?.();
        }}
        visible={settingsVisible}
        showPreferences={showPreferences}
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
    marginTop: 13,
    marginLeft: 11,
    color: COLORS.mainText,
    fontFamily: FONT_FAMILY.titles,
    fontSize: 17,
    textTransform: 'uppercase',
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', marginLeft: 4 },

  scroll: { padding: 16, paddingBottom: 110 },

  card: { 
    marginBottom: 20,
  },
  cardInset: { padding: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  cardHeaderTitle: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { color: COLORS.mainText, fontFamily: FONT_FAMILY.highlightedText, fontSize: 18, textTransform: 'uppercase' },

  seeAll: { flexDirection: 'row', alignItems: 'center' },
  seeAllText: { color: COLORS.mainText },

  centerRow: { 
    alignItems: 'center', 
    paddingTop: 15 },

  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  rowIconWrap: { width: 26, alignItems: 'center' },
  rowTextWrap: { flex: 1, marginLeft: 8 },
  rowTitle: { color: COLORS.mainText, fontFamily: FONT_FAMILY.regularText, fontSize: 18 },
  rowSub: { color: COLORS.text, fontSize: 12, marginTop: 2 },
  sep: { height: 1, backgroundColor: COLORS.borderLight, opacity: 0.6, marginVertical: 2 },

  badgesWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  badge: { width: '31.5%', marginRight: '2.75%', marginBottom: 10 },
  badgeInset: { paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center' },
  badgeTitle: { color: COLORS.mainText, fontSize: 11, textAlign: 'center' },
  badgeXP: { color: COLORS.highlights, fontSize: 11 },

  empty: { color: COLORS.text, marginTop: 4, fontFamily: FONT_FAMILY.regularText, fontSize: 16 },

  rowThumbWrap: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  rowThumb: { width: 28, height: 28, borderRadius: 4, resizeMode: 'cover' },
  link: { color: COLORS.primary, textDecorationLine: 'underline', fontFamily: FONT_FAMILY.boldText },
  emptyLoadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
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
