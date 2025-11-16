import React, { useMemo, useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ExperienceDoc } from '../services/experiences';
import { ExperienceCardProps, ExperiencesList, LittlePixelButton, CreateOptionMenu } from '../shared/components';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING, THEME_COLORS } from '../styles/theme';
import { PostCreatorScreen } from './PostCreatorScreen';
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
  const themeKey = useTheme();
  const THEME = THEME_COLORS[themeKey] ?? THEME_COLORS.default;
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
  const [filteredCards, setFilteredCards] = useState<ExperienceCardProps[]>(experienceCards);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'topRated'>('recent');
  const [dropdownTop, setDropdownTop] = useState<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // derive all categories available from experiences
  const allCategories = useMemo(() => {
    const s = new Set<string>();
    for (const e of experiences) {
      const cats: any = (e as any).categories;
      if (Array.isArray(cats)) for (const c of cats) if (c) s.add(String(c));
    }
    return Array.from(s);
  }, [experiences]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const q = query.trim().toLowerCase();
      const matched = experiences.filter(e => {
        // text match
        const title = String(e.title || '').toLowerCase();
        const desc = String(e.description || '').toLowerCase();
        const textMatch = !q || title.includes(q) || desc.includes(q);
        if (!textMatch) return false;
        // category match (if any selected)
        if (selectedCategories.length === 0) return true;
        const cats: any = (e as any).categories;
        if (!Array.isArray(cats)) return false;
        return selectedCategories.some(sc => cats.includes(sc));
      });

      // Apply sorting
      const sorted = [...matched].sort((a, b) => {
        if (sortBy === 'recent') {
          const ta = a.date ? new Date(a.date).getTime() : 0;
          const tb = b.date ? new Date(b.date).getTime() : 0;
          return tb - ta;
        }
        if (sortBy === 'topRated') {
          const parseRating = (x: any) => {
            if (x == null) return 0;
            const s = String(x).replace(',', '.');
            const n = parseFloat(s);
            return Number.isFinite(n) ? n : 0;
          };
          const ra = parseRating((a as any).rating);
          const rb = parseRating((b as any).rating);
          return rb - ra; // descending: higher rating first
        }
        return 0;
      });

      const out = sorted.map(mapExperienceToCard);
      setFilteredCards(out);
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [experiences, query, selectedCategories, sortBy]);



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
            <View
              style={styles.searchRow}
              onLayout={(e) => {
                const layout = e.nativeEvent.layout;
                setDropdownTop(layout.y + layout.height);
              }}
            >
              <View style={styles.searchWrapper}>
                <SearchBar value={query} onChange={setQuery} onClear={() => setQuery('')} style={{ width: '100%' }} />
              </View>
              <TouchableOpacity
                onPress={() => setShowSortDropdown(prev => !prev)}
                style={[styles.sortBtn, { borderColor: '#f1d7a5', backgroundColor: '#fbe9c8' }]}
                accessibilityLabel="Ordenar"
              >
                <Ionicons name="swap-vertical" size={18} color={THEME.colorText} />
              </TouchableOpacity>
              {(() => {
                const filterActive = showCategoryDropdown || selectedCategories.length > 0;
                return (
                  <TouchableOpacity
                    onPress={() => setShowCategoryDropdown(prev => !prev)}
                    style={[
                      styles.filterBtn,
                      filterActive
                        ? { borderColor: THEME.primary, backgroundColor: THEME.primary }
                        : { borderColor: '#f1d7a5', backgroundColor: '#fbe9c8' },
                    ]}
                    accessibilityLabel="Filtrar por categoría"
                  >
                    <Ionicons name="filter" size={18} color={filterActive ? '#fff' : THEME.colorText} />
                  </TouchableOpacity>
                );
              })()}
            </View>

            {showSortDropdown && (
              <>
                <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => { setShowSortDropdown(false); setShowCategoryDropdown(false); }} />
                <View style={[styles.sortDropdownAbsolute, { top: dropdownTop ?? 80, borderColor: THEME.borderDark, backgroundColor: THEME.colorBackground }] }>
                  <TouchableOpacity
                    style={[styles.sortOption, sortBy === 'recent' && { backgroundColor: THEME.primary }]}
                    onPress={() => { setSortBy('recent'); setShowSortDropdown(false); }}
                  >
                    <Text style={[styles.sortOptionText, sortBy === 'recent' && { color: '#fff' }]}>Añadidas recientemente</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.sortOption, sortBy === 'topRated' && { backgroundColor: THEME.primary }]}
                    onPress={() => { setSortBy('topRated'); setShowSortDropdown(false); }}
                  >
                    <Text style={[styles.sortOptionText, sortBy === 'topRated' && { color: '#fff' }]}>Mejor valoradas</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {showCategoryDropdown && (
              <>
                <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowCategoryDropdown(false)} />
                <View style={[styles.dropdownAbsolute, { top: dropdownTop ?? 80, borderColor: THEME.borderDark, backgroundColor: THEME.colorBackground }] }>
                  <Text style={[styles.dropdownTitle, { color: THEME.colorText, borderColor: THEME.borderDark }]}>Filtrar categorías</Text>
                  <ScrollView contentContainerStyle={styles.dropdownContentVertical} showsVerticalScrollIndicator={true}>
                    {allCategories.length === 0 ? (
                      <Text style={{ color: COLORS.text, padding: SPACING.md }}>No hay categorías</Text>
                    ) : (
                      allCategories.map(cat => {
                        const selected = selectedCategories.includes(cat);
                        return (
                          <TouchableOpacity
                            key={cat}
                            onPress={() => setSelectedCategories(prev => prev.includes(cat) ? prev.filter(x => x !== cat) : [...prev, cat])}
                            style={[styles.chipRow, selected && { backgroundColor: THEME.primary, borderColor: THEME.primary }]}
                          >
                            <Text style={[styles.chipText, selected && { color: '#fff' }]}>{cat}</Text>
                          </TouchableOpacity>
                        );
                      })
                    )}
                  </ScrollView>
                </View>
              </>
            )}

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
  categorySpacer: {
    width: 40,
    height: 36,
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
  }
  ,
  filterBtn: {
    width: 40,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  dropdown: {
    marginHorizontal: SPACING.md,
    marginTop: SPACING.xs,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: SPACING.xs,
  },
  dropdownContent: {
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
  },
  dropdownAbsolute: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    zIndex: 20,
    elevation: 10,
    borderRadius: 10,
    paddingVertical: SPACING.xs,
    maxHeight: 300,
    borderWidth: 1,
  },
  dropdownContentVertical: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    alignItems: 'stretch',
  },
  chipRow: {
    width: '100%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    marginVertical: SPACING.xs,
    justifyContent: 'flex-start',
  },
  dropdownTitle: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderBottomWidth: 1,
  },
  sortBtn: {
    width: 40,
    height: 36,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
    marginRight: SPACING.xs,
  },
  sortDropdownAbsolute: {
    position: 'absolute',
    right: SPACING.md,
    zIndex: 25,
    elevation: 12,
    borderRadius: 8,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    width: 200,
  },
  sortOption: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  sortOptionText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    zIndex: 15,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    marginRight: SPACING.sm,
  },
  chipText: {
    color: COLORS.text,
    fontFamily: FONT_FAMILY.regularText,
  },
});
