import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONT_FAMILY, FONT_SIZE } from '../styles/theme';
import { auth } from '../lib/firebase';
import {
  fetchCompletedExperiencesForUser,
  fetchCompletedExperiencesMetaForUser,
} from '../services/experiences';

type Experience = {
  id: string;
  title: string;
  description: string;
  when?: string;
  imageUri?: string;
};

interface Props {
  completed?: Experience[]; // inicial opcional
  onOpenExperience?: (id: string) => void;
  onOpenExperiencesCatalog?: () => void;
}

const ExperienceRow: React.FC<{ item: Experience; onPress?: () => void }> = ({
  item,
  onPress,
}) => (
  <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.rowThumbWrap}>
      {item.imageUri ? (
        <Image source={{ uri: item.imageUri }} style={styles.rowThumb} />
      ) : (
        <Ionicons name="image-outline" size={22} color={COLORS.mainText} />
      )}
    </View>
    <View style={styles.rowTextWrap}>
      <Text style={styles.rowTitle} numberOfLines={1}>
        {item.title}
      </Text>
      <Text style={styles.rowDescription} numberOfLines={1}>
        {item.description}
      </Text>
      {!!item.when && <Text style={styles.rowSub}>{item.when}</Text>}
    </View>
    <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
  </TouchableOpacity>
);

const pickLatestIso = (arr?: string[]) => {
  if (!arr || arr.length === 0) return undefined;
  let best: string | undefined;
  let bestTs = -Infinity;
  for (const s of arr) {
    const t = Date.parse(s);
    if (!Number.isNaN(t) && t > bestTs) {
      bestTs = t;
      best = s;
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

const loadingGif = require('../../assets/loaders/paw.gif');

export const CompletedExperiencesScreen: React.FC<Props> = ({
  completed: initialCompleted,
  onOpenExperience,
  onOpenExperiencesCatalog,
}) => {
  const [completed, setCompleted] = React.useState<Experience[]>(
    initialCompleted ?? [],
  );
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      setLoading(false);
      return;
    }

    let isCancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const [docs, meta] = await Promise.all([
          fetchCompletedExperiencesForUser(user.uid),
          fetchCompletedExperiencesMetaForUser(user.uid),
        ]);

        const mapped: Experience[] = docs
          .slice()
          .sort((a, b) => {
            const latestA = pickLatestIso(meta[a.id]);
            const latestB = pickLatestIso(meta[b.id]);
            const tA = latestA ? Date.parse(latestA) : 0;
            const tB = latestB ? Date.parse(latestB) : 0;
            // más nuevas primero
            return tB - tA;
          })
          .map((it) => {
            const latest = pickLatestIso(meta[it.id]);
            const when = latest ? timeAgoEs(new Date(latest)) : undefined;
            return {
              id: it.id,
              title: it.title,
              description: it.description ?? '',
              imageUri: it.thumbnailUrl,
              when,
            };
          });

        if (!isCancelled) {
          setCompleted(mapped);
        }
      } catch (e) {
        if (!isCancelled) {
          console.error('CompletedExperiencesScreen load error:', e);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      isCancelled = true;
    };
  }, [initialCompleted]);

  return (
    <View style={styles.container}>
      <View style={styles.cardInset}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Experiencias realizadas</Text>
        </View>

        {loading ? (
          <View style={styles.center}>
            <Image source={loadingGif} style={styles.loadingGif} />
            <Text style={styles.loadingText}>Cargando tus experiencias…</Text>
          </View>
        ) : completed.length === 0 ? (
          <Text style={styles.empty}>
            ¡Aún no hay salidas! Revisa la lista de experiencias disponibles{' '}
            <Text onPress={onOpenExperiencesCatalog} style={styles.link}>
              aquí
            </Text>
          </Text>
        ) : (
          <FlatList
            data={completed}
            keyExtractor={(i) => i.id}
            renderItem={({ item }) => (
              <ExperienceRow
                item={item}
                onPress={() => onOpenExperience?.(item.id)}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.mainBackground },
  card: { flex: 1 },
  cardInset: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingTop: 40,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderColor: COLORS.borderDark,
  },
  title: {
    color: COLORS.mainText,
    fontFamily: FONT_FAMILY.titles,
    fontSize: 17,
    marginTop: 13,
    textTransform: 'uppercase',
    lineHeight: 20,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 20,
  },
  loadingText: {
    color: COLORS.text,
    marginTop: 8,
    fontFamily: FONT_FAMILY.regularText,
    fontSize: 17,
  },
  empty: {
    color: COLORS.text,
    marginTop: 4,
    fontFamily: FONT_FAMILY.regularText,
    fontSize: 12,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  rowThumbWrap: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowThumb: { width: 80, height: 80, borderRadius: 4, resizeMode: 'cover' },
  rowTextWrap: { flex: 1, marginLeft: 8 },
  rowTitle: {
    color: COLORS.mainText,
    fontFamily: FONT_FAMILY.boldText,
    fontSize: FONT_SIZE.Regular2,
  },
  rowDescription: {
    color: COLORS.text,
    paddingTop: 5,
    fontFamily: FONT_FAMILY.regularText,
    fontSize: FONT_SIZE.Regular3,
    paddingRight: 10,
  },
  rowSub: { color: COLORS.text, fontSize: 12, marginTop: 2 },
  sep: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    opacity: 0.6,
    marginVertical: 2,
  },
  loadingGif: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },
  link: {
    color: COLORS.highlights,
    textDecorationLine: 'underline',
    fontFamily: FONT_FAMILY.boldText,
  },
});
