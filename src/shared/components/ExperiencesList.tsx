import React, { useEffect, useState } from 'react';
import { FlatList, View, Text, StyleSheet, RefreshControl } from 'react-native';
import { ExperienceCard } from './ExperienceCard';
import type { ExperienceCardProps } from './ExperienceCard';
import { ExperienceMiniCard } from './ExperienceMiniCard';
import type { ExperienceMiniCardProps } from './ExperienceMiniCard';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import ExperienceDetails from './ExperienceDetails';
import { auth, db, doc, getDoc, onSnapshot, onAuthStateChanged } from '../../lib/firebase';

type ExperienceItem = ExperienceCardProps | ExperienceMiniCardProps;

type ExperiencesListProps = {
  experiences: ExperienceItem[];
  refreshing: boolean; 
  onRefresh: () => void;
  variant?: 'card' | 'mini';
  highlight?: string;
};

export const ExperiencesList: React.FC<ExperiencesListProps> = ({
  experiences,
  refreshing,
  onRefresh,
  variant = 'card',
  highlight,
}) => {
  const [selectedId, setSelectedId] = React.useState<string>('');
  const [showExperienceDetail, setShowExperienceDetail] = React.useState(false);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  const onCardPress = (id: string) => {
    setSelectedId(id);
    setShowExperienceDetail(true);
  };

  useEffect(() => {
    let mounted = true;
    let unsubSnapshot: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubSnapshot) {
        try { unsubSnapshot(); } catch {}
        unsubSnapshot = null;
      }

      if (!user) {
        if (mounted) setCompletedIds(new Set());
        return;
      }

      const uid = user.uid;
      try {
        const snap = await getDoc(doc(db, 'users', uid));
        if (!mounted) return;
        const data: any = snap.exists() ? snap.data() : {};
        const raw: any[] = Array.isArray(data.completedExperiences) ? data.completedExperiences : [];
        const completedArr: string[] = raw.map(x => (typeof x === 'string' ? x : (x && x.id ? String(x.id) : null))).filter(Boolean) as string[];
        setCompletedIds(new Set(completedArr));
      } catch (e) {
        console.warn('No se pudo leer completedExperiences', e);
      }

      unsubSnapshot = onSnapshot(doc(db, 'users', uid), (snap) => {
        if (!mounted) return;
        const d: any = snap.exists() ? snap.data() : {};
        const raw: any[] = Array.isArray(d.completedExperiences) ? d.completedExperiences : [];
        const completedArr: string[] = raw.map(x => (typeof x === 'string' ? x : (x && x.id ? String(x.id) : null))).filter(Boolean) as string[];
        setCompletedIds(new Set(completedArr));
      });
    });

    return () => {
      mounted = false;
      try { unsubAuth(); } catch {}
      if (unsubSnapshot) {
        try { unsubSnapshot(); } catch {}
      }
    };
  }, []);

  const renderItem = ({ item }: { item: ExperienceItem }) => {
    if (variant === 'mini') {
      return (
        <ExperienceMiniCard
          id={item.id}
          title={item.title}
          imageUri={item.imageUri}
          onPress={onCardPress}
        />
      );
    }
    const isCompleted = completedIds.has(item.id);

    // Chequea que la experiencia empiece hoy
    const providedStartsToday = (item as any).startsToday;
    const computeStartsToday = () => {
      const maybeType: any = (item as any).type;
      const dateRange: string[] | undefined = maybeType && maybeType.dateRange ? maybeType.dateRange : (item as any).dateRange;
      const startIso = Array.isArray(dateRange) && dateRange.length > 0 ? dateRange[0] : undefined;
      if (!startIso) return false;
      try {
        const d = new Date(startIso);
        if (Number.isNaN(d.getTime())) return false;
        const now = new Date();
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
      } catch (e) {
        return false;
      }
    };

    const startsToday = typeof providedStartsToday === 'boolean' ? providedStartsToday : computeStartsToday();

    return (
      <ExperienceCard
        {...item}
        onPress={onCardPress}
        completed={isCompleted}
        startsToday={startsToday}
        highlight={highlight}
      />
    );
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No hay experiencias aún</Text>
    </View>
  );

  return (

    <View style={styles.container}>
      <FlatList
        data={experiences}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyComponent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      <ExperienceDetails
        id={selectedId}
        onBack={() => setShowExperienceDetail(false)}
        visible={showExperienceDetail}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.greyText,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 22,
  },
});
