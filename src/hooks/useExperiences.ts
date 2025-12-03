import { useExperiencesCache } from './useExperiencesCache';

// Re-export para mantener compatibilidad con código existente
export const useExperiences = () => {
  const cache = useExperiencesCache();
  return {
    experiences: cache.experiences,
    loading: cache.loading,
    error: cache.error,
    refresh: cache.refresh,
  };
};


