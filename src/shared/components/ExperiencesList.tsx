import React from 'react';
import { FlatList, View, Text, StyleSheet, RefreshControl } from 'react-native';
import { ExperienceCard } from './ExperienceCard';
import type { ExperienceCardProps } from './ExperienceCard';
import { ExperienceMiniCard } from './ExperienceMiniCard';
import type { ExperienceMiniCardProps } from './ExperienceMiniCard';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../../styles/theme';
import ExperienceDetails from './ExperienceDetails';

type ExperienceItem = ExperienceCardProps | ExperienceMiniCardProps;

type ExperiencesListProps = {
  experiences: ExperienceItem[];
  refreshing: boolean; 
  onRefresh: () => void;
  variant?: 'card' | 'mini';
};

export const ExperiencesList: React.FC<ExperiencesListProps> = ({
  experiences,
  refreshing,
  onRefresh,
  variant = 'card',
}) => {
  const [selectedId, setSelectedId] = React.useState<string>('');
  const [showExperienceDetail, setShowExperienceDetail] = React.useState(false);

  const onCardPress = (id: string) => {
    setSelectedId(id);
    setShowExperienceDetail(true);
  };

  const renderItem = ({ item }: { item: ExperienceItem }) => {
    if (variant === 'mini') {
      return (
        <ExperienceMiniCard
          id={item.id}
          title={item.title}
          imageUri={item.imageUri}
          onPress={onCardPress}
        />
      );
    }
    
    return (
      <ExperienceCard
        {...item}
        onPress={onCardPress}
      />
    );
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No hay experiencias aún</Text>
    </View>
  );

  return (

    <View style={styles.container}>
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

      <ExperienceDetails
        id={selectedId}
        onBack={() => setShowExperienceDetail(false)}
        visible={showExperienceDetail}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 100,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.greyText,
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
