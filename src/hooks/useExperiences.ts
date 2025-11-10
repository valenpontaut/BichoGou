import { useCallback, useEffect, useState } from 'react';
import { ExperienceDoc, fetchExperiences, getThumbnailUrl, getImageUrls } from '../services/experiences';

type UseExperiencesResult = {
  experiences: ExperienceDoc[];
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
};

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

export const useExperiences = (): UseExperiencesResult => {
  const [experiences, setExperiences] = useState<ExperienceDoc[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchExperiences();
      const normalized = await normalizeExperiences(data);
      setExperiences(normalized);
      setError(null);
    } catch (err) {
      const normalizedError = err instanceof Error ? err : new Error(String(err));
      setError(normalizedError);
      setExperiences([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const refresh = useCallback(async () => {
    await fetchAll();
  }, [fetchAll]);

  return {
    experiences,
    loading,
    error,
    refresh,
  };
};


