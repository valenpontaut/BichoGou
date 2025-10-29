import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { ExperienceDoc, fetchExperiences } from '../services/experiences';
import { ExperienceCardProps, ExperiencesList } from '../shared/components';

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

export const ExperiencesScreen: React.FC<Props> = ({ onOpenDetails }) => {
  const [experiences, setExperiences] = useState<ExperienceCardProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Experiencias</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Cargando experiencias...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Experiencias</Text>
        {experiences.length > 0 && (
          <Text style={styles.subtitle}>{experiences.length} experiencias</Text>
        )}
      </View>

      <ExperiencesList
        experiences={experiences}
        onCardPress={handleCardPress}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e5e9',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
});
