import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import type { ExperienceDoc } from '../services/experiences';
import { ExperienceCardProps, ExperiencesList, LittlePixelButton, CreateOptionMenu } from '../shared/components';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import { PostCreatorScreen } from './PostCreatorScreen';
import { EventCreatorScreen } from './EventCreatorScreen';
import GridBackground from '../shared/components/gridBackgraound';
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

  return (
    <GridBackground>
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Image source={loadingGif} style={styles.loadingGif} />
            <Text style={styles.loadingText}>Cargando experiencias...</Text>
          </View>
        ) : (
          <ExperiencesList
            experiences={experienceCards}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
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
});
