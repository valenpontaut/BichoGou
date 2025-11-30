import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { ExperienceDoc, fetchExperiences, getThumbnailUrl, getImageUrls } from '../services/experiences';

type ExperiencesCacheContextType = {
  experiences: ExperienceDoc[];
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  getCachedExperience: (id: string) => ExperienceDoc | undefined;
};

const ExperiencesCacheContext = createContext<ExperiencesCacheContextType | null>(null);

const normalizeExperiences = async (experiences: ExperienceDoc[]): Promise<ExperienceDoc[]> => {
  return Promise.all(
    experiences.map(async (experience) => {
      let thumbnailUrl = experience.thumbnailUrl;
      let photos = experience.photos;

      if (!thumbnailUrl) {
        try {
          thumbnailUrl = await getThumbnailUrl(experience.id);
        } catch (thumbnailError) {
          console.warn(
            `useExperiences: no se pudo obtener thumbnail para "${experience.title}" (${experience.id})`,
            thumbnailError
          );
        }
      }

      if ((!photos || photos.length === 0) || !thumbnailUrl) {
        try {
          const urls = await getImageUrls(experience.id);
          if (!thumbnailUrl && urls.length > 0) {
            thumbnailUrl = urls[0];
          }
          if (!photos || photos.length === 0) {
            photos = urls;
          }
        } catch (imagesError) {
          console.warn(
            `useExperiences: no se pudieron obtener fotos para "${experience.title}" (${experience.id})`,
            imagesError
          );
        }
      }

      return {
        ...experience,
        thumbnailUrl: thumbnailUrl ?? experience.thumbnailUrl,
        photos: photos ?? experience.photos,
      } as ExperienceDoc;
    })
  );
};

export const ExperiencesCacheProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [experiences, setExperiences] = useState<ExperienceDoc[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const refreshPromiseRef = useRef<Promise<void> | null>(null);

  const fetchAll = useCallback(async () => {
    // Si ya hay una carga en progreso, retornar esa promesa
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    const promise = (async () => {
      try {
        setLoading(true);
        const data = await fetchExperiences();
        const normalized = await normalizeExperiences(data);
        setExperiences(normalized);
        setError(null);
        setIsInitialized(true);
      } catch (err) {
        const normalizedError = err instanceof Error ? err : new Error(String(err));
        setError(normalizedError);
        setExperiences([]);
      } finally {
        setLoading(false);
        refreshPromiseRef.current = null;
      }
    })();

    refreshPromiseRef.current = promise;
    return promise;
  }, []);

  useEffect(() => {
    // Solo cargar una vez al inicializar
    if (!isInitialized) {
      fetchAll();
    }
  }, [isInitialized, fetchAll]);

  const refresh = useCallback(async () => {
    await fetchAll();
  }, [fetchAll]);

  const getCachedExperience = useCallback((id: string): ExperienceDoc | undefined => {
    return experiences.find(exp => exp.id === id);
  }, [experiences]);

  return (
    <ExperiencesCacheContext.Provider
      value={{
        experiences,
        loading,
        error,
        refresh,
        getCachedExperience,
      }}
    >
      {children}
    </ExperiencesCacheContext.Provider>
  );
};

export const useExperiencesCache = (): ExperiencesCacheContextType => {
  const context = useContext(ExperiencesCacheContext);
  if (!context) {
    throw new Error('useExperiencesCache must be used within ExperiencesCacheProvider');
  }
  return context;
};

