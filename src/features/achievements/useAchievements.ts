// src/features/achievements/useAchievements.ts
import { useEffect, useMemo, useState } from 'react';
import { auth, db, doc, getDoc, onAuthStateChanged } from '../../lib/firebase';
import { spriteData } from './achievement';

const imgGastroBronce = require('../../../assets/achievements/gastro-bronce.png');
const imgEntreBronce = require('../../../assets/achievements/entre-bronce.png');
const imgEntreBronce2 = require('../../../assets/achievements/entre-bronce2.png');
const imgSocialBronce = require('../../../assets/achievements/social-bronce.png');
const imgDeporteGold = require('../../../assets/achievements/depo-gold.png');
const imgNaturalezaBronce = require('../../../assets/achievements/naturaleza-bronce.png');
const defaultImage = require('../../../assets/achievements/entre-bronce2.png');

const mapImage = (imgPath?: string, category?: string) => {
  if (category) {
    const c = category.toLowerCase();
    if (c.includes('gastronom')) return imgGastroBronce;
    if (c.includes('entretenim') || c.includes('entre')) return imgEntreBronce;
    if (c.includes('social')) return imgEntreBronce2;
    if (c.includes('deport')) return imgDeporteGold;
    if (c.includes('naturaleza')) return imgNaturalezaBronce;
  }

  if (!imgPath) return defaultImage;
  const p = imgPath.toLowerCase();
  if (p.includes('critico') || p.includes('critico-copado')) return imgSocialBronce;
  if (p.includes('arquitecto') || p.includes('planes')) return imgSocialBronce;
  return defaultImage;
};

export type AchievementItem = {
  id: string;
  title: string;
  description?: string;
  imageUri?: any;
  unlocked: boolean;
};

export const useAchievements = () => {
  const [loading, setLoading] = useState(true);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);

  // cargar achievements del usuario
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
        if (!mounted) return;

        const userData: any = userSnap.exists() ? userSnap.data() : {};
        const achievements: string[] = Array.isArray(userData.achievements)
          ? userData.achievements
          : [];
        setUnlockedAchievements(achievements);
        setLoading(false);
      } catch (e) {
        console.error('[useAchievements] error fetching user achievements', e);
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

  const items = useMemo<AchievementItem[]>(() => {
    const out: AchievementItem[] = [];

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

  return { items, loading, unlockedAchievements };
};
