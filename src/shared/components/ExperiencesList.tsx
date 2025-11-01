import React from 'react';
import { FlatList, View, Text, StyleSheet, RefreshControl } from 'react-native';
import { ExperienceCard } from './ExperienceCard';
import type { ExperienceCardProps } from './ExperienceCard';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';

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
          tintColor={COLORS.primary}
        />
      }
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    padding: SPACING.md,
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
    fontSize: FONT_SIZE.Title1,
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.mainText,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 22,
  },
});
