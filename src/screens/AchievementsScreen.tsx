import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Image, ActivityIndicator } from 'react-native';
import GridBackground from '../shared/components/gridBackgraound';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { spriteData } from '../features/achievements/achievement';
import { auth, db, doc, getDoc, onAuthStateChanged } from '../lib/firebase';

const imgGastroBronce = require('../../assets/achievements/gastro-bronce.png');
const imgEntreBronce = require('../../assets/achievements/entre-bronce.png');
const imgEntreBronce2 = require('../../assets/achievements/entre-bronce2.png');
const imgSocialBronce = require('../../assets/achievements/social-bronce.png');
const imgDeporteGold = require('../../assets/achievements/depo-gold.png');
const imgNaturalezaBronce = require('../../assets/achievements/naturaleza-bronce.png');
const defaultImage = require('../../assets/achievements/entre-bronce2.png');


// Simplified image mapping: prefer category when provided, fallback to heuristics
const mapImage = (imgPath?: string, category?: string) => {
  if (category) {
    const c = category.toLowerCase();
    if (c.includes('gastronom')) return imgGastroBronce; // matches Gastronomía / Gastronomia
    if (c.includes('entretenim') || c.includes('entre')) return imgEntreBronce;
    if (c.includes('social')) return imgEntreBronce2;
    if (c.includes('deport')) return imgDeporteGold;
    if (c.includes('naturaleza')) return imgNaturalezaBronce;
  }

  // Fallback: keep existing heuristics based on image path/name
  if (!imgPath) return defaultImage;
  const p = imgPath.toLowerCase();
  if (p.includes('critico') || p.includes('critico-copado')) return imgSocialBronce;
  if (p.includes('arquitecto') || p.includes('planes')) return imgSocialBronce;
  return defaultImage;
};

type CardItem = {
  id: string;
  title: string;
  description?: string;
  imageUri?: any;
  unlocked: boolean;
};

export const AchievementsScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);

  // Fetch user achievements on mount
  useEffect(() => {
    let mounted = true;
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (mounted) {
          setUnlockedAchievements([]);
          setLoading(false);
        }
        return;
      }

      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (mounted) {
          const userData: any = userSnap.exists() ? userSnap.data() : {};
          const achievements: string[] = Array.isArray(userData.achievements)
            ? userData.achievements
            : [];
          setUnlockedAchievements(achievements);
          setLoading(false);
        }
      } catch (e) {
        console.error('[AchievementsScreen] error fetching user achievements', e);
        if (mounted) {
          setUnlockedAchievements([]);
          setLoading(false);
        }
      }
    });

    return () => {
      mounted = false;
      unsubAuth();
    };
  }, []);

  const items = useMemo<CardItem[]>(() => {
    const out: CardItem[] = [];

    // do exp - categories
    const doExp = spriteData['do exp'];
    Object.keys(doExp).forEach((category) => {
      const arr = (doExp as any)[category] as any[];
      arr.forEach((a, i) => {
        const id = `doexp-${category}-${i}`;
        out.push({
          id,
          title: a.name,
          description: `${category} · x${a.quantity} · ${a.xp} XP`,
          // Prefer category-based mapping for clarity
          imageUri: mapImage(a.image, category),
          unlocked: unlockedAchievements.includes(id),
        });
      });
    });

    // review achievements
    const reviews = spriteData['review'] as any;
    Object.keys(reviews).forEach((tier) => {
      const a = (reviews as any)[tier];
      const id = `review-${tier}`;
      out.push({
        id,
        title: a.name,
        description: `Review · x${a.quantity} · ${a.xp} XP`,
        imageUri: mapImage(a.image),
        unlocked: unlockedAchievements.includes(id),
      });
    });

    // publish achievements
    const publishes = spriteData['publish exp'] as any;
    Object.keys(publishes).forEach((tier) => {
      const a = (publishes as any)[tier];
      const id = `publish-${tier}`;
      out.push({
        id,
        title: a.name,
        description: `Publish · x${a.quantity} · ${a.xp} XP`,
        imageUri: mapImage(a.image),
        unlocked: unlockedAchievements.includes(id),
      });
    });

    return out;
  }, [unlockedAchievements]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise((res) => setTimeout(res, 400));
    const user = auth.currentUser;
    if (user) {
      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        const userData: any = userSnap.exists() ? userSnap.data() : {};
        const achievements: string[] = Array.isArray(userData.achievements)
          ? userData.achievements
          : [];
        setUnlockedAchievements(achievements);
      } catch (e) {
        console.error('[AchievementsScreen] refresh failed', e);
      }
    } 
    setRefreshing(false);
  };

  const renderAchievementCard = ({ item }: { item: CardItem }) => {
    const opacity = item.unlocked ? 1 : 0.4;
    
    return (
      <View style={[styles.card, { opacity }]}>
        <View style={styles.cardContainer}>
          {/* Imagen a la izquierda */}
          <View style={styles.imageContainer}>
            {item.imageUri ? (
              <Image
                source={item.imageUri}
                style={styles.image}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.placeholderImage} />
            )}
          </View>

          {/* Contenido a la derecha */}
          <View style={styles.content}>
            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>
            {!item.unlocked && (
              <Text style={styles.lockedLabel}>No desbloqueado</Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No hay achievements aún</Text>
    </View>
  );

  if (loading) {
    return (
      <GridBackground>
        <View style={styles.container}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        </View>
      </GridBackground>
    );
  }

  return (
    <GridBackground>
      <View style={styles.container}>
        <View style={styles.header} />
        <FlatList
          data={items}
          renderItem={renderAchievementCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmptyComponent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </GridBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.sm,
    paddingTop: 40,
    paddingBottom: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingStart: SPACING.md,
    alignItems: 'center',
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  card: {
    marginBottom: SPACING.md,
    backgroundColor: 'transparent',
  },
  cardContainer: {
    position: 'relative',
    flexDirection: 'row',
    height: 120,
  },
  imageContainer: {
    width: 100,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.greyText,
  },
  content: {
    flex: 1,
    padding: SPACING.sm,
    marginLeft: SPACING.sm,
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    marginBottom: 4,
    lineHeight: 20,
  },
  description: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    lineHeight: 18,
    marginBottom: SPACING.sm,
    flex: 1,
  },
  lockedLabel: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    fontStyle: 'italic',
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.greyText,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AchievementsScreen;
