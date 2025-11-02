import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Modal } from 'react-native';
import { ExperienceDoc, fetchExperiences } from '../services/experiences';
import { ExperienceCardProps, ExperiencesList } from '../shared/components';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { PostCreatorScreen } from './PostCreatorScreen';

type Props = {
  onOpenDetails?: (id: string) => void;
};

const mapExperienceToCard = (experience: ExperienceDoc): ExperienceCardProps => ({
  id: experience.id,
  title: experience.title,
  description: experience.description,
  imageUri: experience.thumbnailUrl ? experience.thumbnailUrl : require('../../images/cafecito-patio.jpeg'),
  timestamp: new Date(experience.date),
  userId: experience.userId,
});

interface Post {
  id: string;
  title: string;
  description: string;
  imageUri: string;
  timestamp: Date;
}

export const ExperiencesScreen: React.FC<Props> = ({ onOpenDetails }) => {
  const [experiences, setExperiences] = useState<ExperienceCardProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showPostCreator, setShowPostCreator] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);

  const handleAddPost = () => {
    setShowPostCreator(true);
  };

  const handlePostCreatorClose = () => {
    setShowPostCreator(false);
  };

  const handlePostCreated = (post: Post) => {
    console.log('Nueva publicación creada:', post);
    setPosts(prevPosts => [post, ...prevPosts]);
  };

  const fetchAndSetExperiences = async () => {
    try {
      setLoading(true);
      const data = await fetchExperiences();
      const mapped = data
        .map(mapExperienceToCard)
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      setExperiences(mapped);
    } catch (error) {
      console.error('Failed to load experiences:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAndSetExperiences();
    setRefreshing(false);
  };

  const handleCardPress = (id: string) => {
    onOpenDetails?.(id);
  };

  useEffect(() => {
    fetchAndSetExperiences();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowPostCreator(true)}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Cargando experiencias...</Text>
        </View>
      ) : (
        <ExperiencesList
          experiences={experiences}
          onCardPress={handleCardPress}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      )}

      <PostCreatorScreen
        visible={showPostCreator}
        onClose={() => setShowPostCreator(false)}
        onPostCreated={handlePostCreated}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.mainBackground,
  },
  header: {
    paddingHorizontal: SPACING.sm,
    paddingTop: 40,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.mainBackground,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingStart: SPACING.md,
    alignItems: 'center',
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.secondaryBackground,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  addButtonText: {
    fontSize: 38,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
});
