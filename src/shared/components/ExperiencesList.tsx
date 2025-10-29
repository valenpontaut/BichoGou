import React from 'react';
import { FlatList, View, Text, StyleSheet, RefreshControl } from 'react-native';
import { ExperienceCard } from './ExperienceCard';
import type { ExperienceCardProps } from './ExperienceCard';

interface ExperiencesListProps {
  experiences: ExperienceCardProps[];
  onCardPress: (id: string) => void;
  refreshing: boolean;
  onRefresh: () => void;
}

export const ExperiencesList: React.FC<ExperiencesListProps> = ({
  experiences,
  onCardPress,
  refreshing,
  onRefresh,
}) => {
  const renderItem = ({ item }: { item: ExperienceCardProps }) => (
    <ExperienceCard
      {...item}
      onPress={onCardPress}
    />
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>📝</Text>
      <Text style={styles.emptyTitle}>No hay experiencias aún</Text>
      <Text style={styles.emptySubtext}>
        Crea tu primera experiencia desde la pantalla de inicio
      </Text>
    </View>
  );

  return (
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
          tintColor="#007AFF"
        />
      }
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
});
