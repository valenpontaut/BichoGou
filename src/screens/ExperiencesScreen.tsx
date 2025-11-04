import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { ExperienceDoc, fetchExperiences } from '../services/experiences';
import { ExperienceCardProps, ExperiencesList, LittleButton } from '../shared/components';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { PostCreatorScreen } from './PostCreatorScreen';
import GridBackground from '../shared/components/gridBackgraound';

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

  useEffect(() => {
    fetchAndSetExperiences();
  }, []);

  return (
    <GridBackground>
      <View style={styles.container}>
        <View style={styles.header}>
          <LittleButton text="+" onPress={() => setShowPostCreator(true)} />
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Cargando experiencias...</Text>
          </View>
        ) : (
          <ExperiencesList
            experiences={experiences}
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
