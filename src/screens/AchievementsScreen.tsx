import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Image } from 'react-native';
import GridBackground from '../shared/components/gridBackgraound';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { spriteData } from '../features/achievements/achievement';

// static requires for local achievement images (current folder: assets/achievements)
const imgGastroBronce = require('../../assets/achievements/gastro-bronce.png');
const imgEntreBronce = require('../../assets/achievements/entre-bronce.png');
const imgEntreBronce2 = require('../../assets/achievements/entre-bronce2.png');
const imgSocialBronce = require('../../assets/achievements/social-bronce.png');
const imgDeporteGold = require('../../assets/achievements/depo-gold.png');
const imgNaturalezaBronce = require('../../assets/achievements/naturaleza-bronce.png');
const defaultImage = require('../../assets/achievements/entre-bronce2.png');

/**
 * Map the original image path or name (from `achievement.ts`) to the actual
 * asset file present in `assets/achievements`. We match by keywords so renombrar
 * archivos no romperá la pantalla mientras exista una imagen representativa.
 */
const mapImage = (imgPath?: string) => {
  if (!imgPath) return defaultImage;
  const p = imgPath.toLowerCase();
  if (p.includes('gourmet') || p.includes('degustador') || p.includes('catador')) return imgGastroBronce;
  if (p.includes('festival') || p.includes('cazador') || p.includes('shows')) return imgEntreBronce2;
  if (p.includes('entretenimiento') || p.includes('entre')) return imgEntreBronce;
  if (p.includes('sociable') || p.includes('social')) return imgSocialBronce;
  if (p.includes('deportista') || p.includes('depor') || p.includes('deporte')) return imgDeporteGold;
  if (p.includes('explorador') || p.includes('naturaleza')) return imgNaturalezaBronce;
  if (p.includes('critico') || p.includes('critico-copado')) return imgSocialBronce;
  if (p.includes('arquitecto') || p.includes('planes')) return imgGastroBronce;
  return defaultImage;
};

type CardItem = {
  id: string;
  title: string;
  description?: string;
  imageUri?: any;
};

export const AchievementsScreen: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);

  const items = useMemo<CardItem[]>(() => {
    const out: CardItem[] = [];

    // do exp -> categories -> array
    const doExp = spriteData['do exp'];
    Object.keys(doExp).forEach((cat) => {
      const arr = (doExp as any)[cat] as any[];
      arr.forEach((a, i) => {
        out.push({
          id: `doexp-${cat}-${i}`,
          title: a.name,
          description: `${a.xp} XP · x${a.quantity} · ${cat}`,
          imageUri: mapImage(a.image),
        });
      });
    });

    // review and publish exp (tiers)
    const reviews = spriteData['review'] as any;
    Object.keys(reviews).forEach((tier) => {
      const a = (reviews as any)[tier];
      out.push({
        id: `review-${tier}`,
        title: a.name,
        description: `${a.xp} XP · x${a.quantity} · Rango ${tier}`,
        imageUri: mapImage(a.image),
      });
    });

    const publishes = spriteData['publish exp'] as any;
    Object.keys(publishes).forEach((tier) => {
      const a = (publishes as any)[tier];
      out.push({
        id: `publish-${tier}`,
        title: a.name,
        description: `${a.xp} XP · x${a.quantity} · Rango ${tier}`,
        imageUri: mapImage(a.image),
      });
    });

    return out;
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    // achievements are hardcoded — simulate brief refresh
    await new Promise((res) => setTimeout(res, 400));
    setRefreshing(false);
  };

  const renderAchievementCard = ({ item }: { item: CardItem }) => (
    <View style={styles.card}>
      <View style={styles.cardContainer}>
        {/* Imagen a la izquierda (sin recorte) */}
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
        </View>
      </View>
    </View>
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No hay achievements aún</Text>
    </View>
  );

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
    opacity: 0.95,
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
});

export default AchievementsScreen;
