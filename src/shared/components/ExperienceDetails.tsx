// src/screens/ExperienceDetails.tsx
import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  FlatList,
  ScrollView,
  TouchableOpacity,
  BackHandler,
} from "react-native";
import { ExperienceDoc, fetchExperienceById, getImageUrls } from "../../services/experiences";

type Props = {
  id: string;
  onBack?: () => void;
};

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString("es-AR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const RatingStars: React.FC<{ rating?: number }> = ({ rating = 0 }) => {
  const full = Math.floor(rating);
  const stars = Array.from({ length: 5 }, (_, i) => (i < full ? "★" : "☆")).join(" ");
  return <Text style={styles.rating}>{stars}</Text>;
};

const PhotoItem: React.FC<{ uri: string }> = ({ uri }) => (
  <Image source={{ uri }} style={styles.photo} resizeMode="cover" />
);

export const ExperienceDetails: React.FC<Props> = ({ id, onBack }) => {
  const [row, setRow] = useState<ExperienceDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [photos, setPhotos] = useState<string[]>([]);

  const onReturn = () => {
      onBack?.();
      sub.remove();
      return true;
    };
  const sub = BackHandler.addEventListener('hardwareBackPress', onReturn);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchExperienceById(id);
        const photoUrls = await getImageUrls(id);
        if (!cancelled) {
          setRow(data);
          setPhotos(photoUrls);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const headerTitle = useMemo(() => row?.title ?? "Detalle de experiencia", [row?.title]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Cargando...</Text>
      </View>
    );
  }

  if (!row) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>No se encontró la experiencia.</Text>
        {onReturn && (
          <TouchableOpacity onPress={onReturn} style={styles.backBtn}>
            <Text style={styles.backText}>Volver</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {onReturn && (
        <TouchableOpacity onPress={onReturn} style={styles.backBtn}>
          <Text style={styles.backText}>← Volver</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.title}>{headerTitle}</Text>

      <Text style={styles.meta}>
        {row.eventType ? row.eventType.toUpperCase() : "EXPERIENCIA"} · {formatDate(row.date)}
      </Text>

      {row.location?.name && <Text style={styles.location}>📍 {row.location.name}</Text>}

      {row.time && <Text style={styles.time}>🕒 {row.time}</Text>}

      {!!row.rating && <RatingStars rating={row.rating} />}

      <Text style={styles.description}>{row.description}</Text>

      {row.scheduleText && (
        <>
          <Text style={styles.sectionHeader}>Horarios</Text>
          <Text style={styles.schedule}>{row.scheduleText}</Text>
        </>
      )}

      {photos?.length ? (
        <>
          <Text style={styles.sectionHeader}>Fotos</Text>
          <FlatList
            data={photos}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(u, i) => `${u}-${i}`}
            renderItem={({ item }) => <PhotoItem uri={item} />}
            contentContainerStyle={styles.photosList}
          />
        </>
      ) : null}

      {row.userId && <Text style={styles.footer}>Recomendado por: {row.userId}</Text>}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 20, paddingBottom: 40 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  loadingText: { marginTop: 8, color: "#666" },
  error: { color: "#cc0000" },

  backBtn: { marginBottom: 8 },
  backText: { color: "#007AFF", fontSize: 16, fontWeight: "600" },

  title: { fontSize: 24, fontWeight: "800", color: "#111", marginBottom: 6 },
  meta: { color: "#666", marginBottom: 10 },
  location: { fontSize: 14, color: "#333", marginBottom: 4 },
  time: { fontSize: 14, color: "#333", marginBottom: 10 },
  rating: { fontSize: 18, color: "#f5a623", marginBottom: 12 },

  description: { fontSize: 16, color: "#333", lineHeight: 22, marginTop: 8 },

  sectionHeader: { fontSize: 16, fontWeight: "700", marginTop: 18, marginBottom: 8, color: "#222" },
  schedule: { fontSize: 14, color: "#444", lineHeight: 20 },

  photosList: { gap: 10 },
  photo: { width: 180, height: 120, borderRadius: 10, backgroundColor: "#eee" },

  footer: { marginTop: 22, fontSize: 12, color: "#888", fontStyle: "italic" },
});
