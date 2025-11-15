import React, { useMemo, useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ExperienceDoc } from '../services/experiences';
import { ExperienceCardProps, ExperiencesList, LittlePixelButton, CreateOptionMenu } from '../shared/components';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING, THEME_COLORS } from '../styles/theme';
const FROG = THEME_COLORS.frog;
import { PostCreatorScreen } from './PostCreatorScreen';
import { PixelFrame } from '../styles/PixelFrame';
import { EventCreatorScreen } from './EventCreatorScreen';
import GridBackground from '../shared/components/gridBackgraound';
import SearchBar from '../shared/components/SearchBar';
import { useExperiences } from '../hooks/useExperiences';
import { useTheme } from '../features/pet/hooks/useTheme';

type Props = {
  onOpenDetails?: (id: string) => void;
};

const mapExperienceToCard = (experience: ExperienceDoc): ExperienceCardProps => ({
  id: experience.id,
  title: experience.title,
  description: experience.description,
  imageUri: experience.thumbnailUrl ? experience.thumbnailUrl : require('../../images/cafecito-patio.jpeg'),
  userId: experience.userId,
});

interface Post {
  id: string;
  title: string;
  description: string;
  imageUri: string;
}

const loadingGif = require('../../assets/loaders/paw.gif');

export const ExperiencesScreen: React.FC<Props> = ({ onOpenDetails }) => {
  const { experiences, loading, refresh } = useExperiences();
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showPostCreator, setShowPostCreator] = useState(false);
  const [showEventCreator, setShowEventCreator] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);

  const handleAddButton = () => {
    setShowCreateMenu(true);
  };

  const handleSelectExperience = () => {
    setShowPostCreator(true);
  };

  const handleSelectEvent = () => {
    setShowEventCreator(true);
  };

  const handlePostCreatorClose = () => {
    setShowPostCreator(false);
  };

  const handlePostCreated = (post: Post) => {
    console.log('Nueva publicación creada:', post);
    setPosts(prevPosts => [post, ...prevPosts]);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const experienceCards = useMemo<ExperienceCardProps[]>(
    () => experiences.map(mapExperienceToCard),
    [experiences]
  );

  // Search/filter states
  const [query, setQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [filteredCards, setFilteredCards] = useState<ExperienceCardProps[]>(experienceCards);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  // Extract categories from experiences
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    for (const e of experiences) {
      const cats: any = (e as any).categories;
      if (Array.isArray(cats)) for (const c of cats) if (c) set.add(String(c));
    }
    return Array.from(set);
  }, [experiences]);

  useEffect(() => {
    // debounce filtering
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const q = query.trim().toLowerCase();
      const out = experiences
        .filter(e => {
          const matchText = q === '' || (String(e.title || '').toLowerCase().includes(q) || String(e.description || '').toLowerCase().includes(q));
          if (!matchText) return false;
          if (selectedCategories.length === 0) return true;
          const cats: any = (e as any).categories;
          if (!Array.isArray(cats)) return false;
          // require that experience has at least one of selected categories
          return selectedCategories.some(sc => cats.includes(sc));
        })
        .map(mapExperienceToCard);
      setFilteredCards(out);
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [experiences, query, selectedCategories]);


  return (
    <GridBackground>
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Image source={loadingGif} style={styles.loadingGif} />
            <Text style={styles.loadingText}>Cargando experiencias...</Text>
          </View>
        ) : (
          <View style={styles.contentArea}>
            <View style={styles.searchRow}>
              <View style={styles.searchWrapper}>
                <SearchBar value={query} onChange={setQuery} onClear={() => setQuery('')} style={{ width: '100%' }} />
              </View>
              <TouchableOpacity
                onPress={() => setShowCategoryModal(true)}
                style={styles.categoryIconBtn}
                accessibilityLabel="Filtrar por categoría"
              >
                <Ionicons name="filter" size={18} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <Modal visible={showCategoryModal} animationType="fade" transparent>
              <View style={styles.modalBackdrop}>
                <PixelFrame theme="frog" background style={styles.pixelWrap}>
                  <View style={styles.modalBox}>
                  <Text style={styles.modalTitle}>Filtrar por categoría</Text>
                  <ScrollView style={styles.modalScroll} contentContainerStyle={{ paddingBottom: SPACING.sm }}>
                    {allCategories.map(cat => {
                      const selected = selectedCategories.includes(cat);
                      return (
                        <TouchableOpacity
                          key={cat}
                          onPress={() => setSelectedCategories(prev => prev.includes(cat) ? prev.filter(x => x !== cat) : [...prev, cat])}
                          style={[styles.modalCategoryRow, selected && styles.modalCategoryRowActive]}
                        >
                          <Text style={[styles.modalCategoryLabel, selected && styles.modalCategoryLabelActive]}>{cat}</Text>
                          <View style={[styles.modalCheckbox, selected && styles.modalCheckboxSelected]}>
                            {selected ? <Text style={styles.modalCheckboxTick}>✓</Text> : null}
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                  <View style={styles.modalFooter}>
                    <TouchableOpacity onPress={() => { setSelectedCategories([]); setShowCategoryModal(false); }} style={styles.modalClearBtn}>
                      <Text style={styles.modalClearText}>Limpiar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setShowCategoryModal(false)} style={styles.modalActionBtn}>
                      <Text style={styles.modalActionText}>Hecho</Text>
                    </TouchableOpacity>
                  </View>
                  </View>
                </PixelFrame>
              </View>
            </Modal>

            <ExperiencesList
              experiences={filteredCards}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              highlight={query}
            />
          </View>
        )}

        <View style={styles.floatingButton}>
          <LittlePixelButton 
            theme={useTheme()}
            type="add"
            onPress={handleAddButton}
          />
        </View>

        <CreateOptionMenu
          visible={showCreateMenu}
          onClose={() => setShowCreateMenu(false)}
          onSelectExperience={handleSelectExperience}
          onSelectEvent={handleSelectEvent}
        />
        <PostCreatorScreen
          visible={showPostCreator}
          onClose={() => setShowPostCreator(false)}
          onPostCreated={handlePostCreated}
        />
        <EventCreatorScreen
          visible={showEventCreator}
          onClose={() => setShowEventCreator(false)}
          onEventCreated={(event) => {
            const post: Post = {
              id: event.id,
              title: event.title,
              description: event.description,
              imageUri: event.imageUri,
            };
            handlePostCreated(post);
          }}
        />
      </View>
    </GridBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  floatingButton: {
    position: 'absolute',
    bottom: SPACING.md,
    left: SPACING.md,
    zIndex: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  loadingGif: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },
  //////////////////////////////////////////////
  categoryIconBtn: {
    backgroundColor: '#fbe9c8',
    borderWidth: 2,
    borderColor: '#f1d7a5',
    borderRadius: 18,
    padding: 6,
    width: 40,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  pixelWrap: {
    alignSelf: 'center',
    width: '85%',
    maxHeight: '60%',
    borderRadius: 14,
    overflow: 'hidden',
  },
  contentArea: {
    flex: 1,
    paddingTop: SPACING.xl,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  searchWrapper: {
    flex: 1,
  },
  modalBox: {
    backgroundColor: FROG.colorBackground,
    padding: SPACING.md,
    borderRadius: 12,
    maxHeight: '100%',
  },

  modalTitle: {
    fontFamily: FONT_FAMILY.boldText,
    marginBottom: SPACING.sm,
    fontSize: FONT_SIZE.Regular2,
    color: COLORS.mainText,
  },
  modalScroll: {
    marginBottom: SPACING.sm,
    maxHeight: 300,
  },
  modalCategoryRow: {
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
  },
  modalCategoryRowActive: {
    backgroundColor: 'rgba(173,193,120,0.12)',
  },
  modalCategoryLabel: {
    color: COLORS.text,
  },
  modalCategoryLabelActive: {
    color: FROG.primary,
    fontFamily: FONT_FAMILY.boldText,
  },
  modalCheckbox: {
    width: 26,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCheckboxSelected: {
    backgroundColor: FROG.primary,
    borderColor: FROG.primary,
  },
  modalCheckboxTick: {
    color: '#fff',
    fontSize: 12,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: SPACING.md,
  },
  modalActionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: FROG.primary,
    borderRadius: 8,
  },
  modalClearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: SPACING.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: FROG.borderDark,
    backgroundColor: 'transparent',
  },
  modalActionText: {
    color: '#fff',
    fontFamily: FONT_FAMILY.boldText,
  },
  modalClearText: {
    color: FROG.borderDark,
    fontFamily: FONT_FAMILY.boldText,
  },
});
