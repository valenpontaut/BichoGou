// src/hooks/useExperiences.ts
import { useEffect, useState } from "react";
import { ExperienceDoc, subscribeExperiences } from "../services/experiences";

export function useExperiences(userId: string) {
  const [data, setData] = useState<ExperienceDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeExperiences(userId, (rows) => {
      setData(rows);
      setLoading(false);
    });
    return () => unsub();
  }, [userId]);

  return { data, loading, error };
}
