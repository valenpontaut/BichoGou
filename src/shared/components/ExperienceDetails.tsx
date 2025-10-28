// src/screens/ExperienceDetails.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Linking,
} from "react-native";
import type { FlatListProps } from "react-native";
import { Ionicons } from "@expo/vector-icons";
// ⬇️ Ajusta esta ruta si es necesario (../services/experiences es lo usual)
import { ExperienceDoc, fetchExperienceById } from "../../services/experiences";
import { ReviewCreator } from "./ReviewCreator";
import { LocationInfo } from "./LocationInfo";
import { ReviewDoc, subscribeReviews } from "../../services/reviews";

type Props = { id: string; onBack?: () => void };

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HERO_HEIGHT = 280;
const AUTOPLAY_MS = 3000;

export const ExperienceDetails: React.FC<Props> = ({ id, onBack }) => {
  const [row, setRow] = useState<ExperienceDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<"reviews" | "photos">("reviews");
  const [showCreateReview, setShowCreateReview] = useState(false);


  // carrusel
  const flatRef = useRef<FlatList<string>>(null);
  const indexRef = useRef(0);
  const [visibleIndex, setVisibleIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchExperienceById(id);
        if (!cancelled) setRow(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // autoplay + loop
  useEffect(() => {
    const total = row?.photos?.length ?? 0;
    if (total < 2) return;
    const t = setInterval(() => {
      const next = (indexRef.current + 1) % total;
      flatRef.current?.scrollToIndex({ index: next, animated: true });
      indexRef.current = next;
      setVisibleIndex(next);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [row?.photos?.length]);

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    indexRef.current = next;
    setVisibleIndex(next);
  };

  const getItemLayout: FlatListProps<string>["getItemLayout"] = (_data, index) => ({
    length: SCREEN_WIDTH,
    offset: SCREEN_WIDTH * index,
    index,
  });

  const title = useMemo(() => row?.title ?? "Detalle de experiencia", [row?.title]);

  const openMaps = () => {
    const q =
      row?.location?.lat && row?.location?.lng
        ? `${row.location.lat},${row.location.lng}`
        : encodeURIComponent(row?.location?.name || title);
    const url = `https://www.google.com/maps/search/?api=1&query=${q}`;
    Linking.openURL(url).catch(() => {});
  };

  // Reviews

  const [reviews, setReviews] = useState<ReviewDoc[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // Suscripción en tiempo real a reviews
  useEffect(() => {
    if (tab !== 'reviews') return;

    setReviewsLoading(true);
    
    const unsubscribe = subscribeReviews(id, (fetchedReviews) => {
      setReviews(fetchedReviews);
      setReviewsLoading(false);
    });

    // Cleanup: cancelar suscripción al desmontar o cambiar de tab
    return () => unsubscribe();
  }, [tab, id]);

  const handleReviewSubmit = () => {
    // La suscripción actualizará automáticamente cuando se agregue la review
    console.log('Review creada - la lista se actualizará automáticamente');
  };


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
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.closeBtnInline}>
            <Text style={styles.backText}>Volver</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  const photos = row.photos ?? [];

  return (
    <View style={styles.container}>
      {/* Carrusel */}
      <View style={styles.hero}>
        {onBack && (
          <TouchableOpacity
            onPress={onBack}
            style={styles.closeBtn}
            hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
            accessibilityLabel="Cerrar"
            accessibilityRole="button"
          >
            <Ionicons name="close" size={30} color="#fff" />
          </TouchableOpacity>
        )}

        {photos.length ? (
          <>
            <FlatList
              ref={flatRef}
              data={photos}
              keyExtractor={(u, i) => `${u}-${i}`}
              renderItem={({ item }) => (
                <Image source={{ uri: item }} style={styles.heroImage} resizeMode="cover" />
              )}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={onMomentumEnd}
              getItemLayout={getItemLayout}
            />
            <View style={styles.dots}>
              {photos.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    visibleIndex === i && styles.dotActive,
                    i !== photos.length - 1 && { marginRight: 6 },
                  ]}
                />
              ))}
            </View>
          </>
        ) : (
          <View style={[styles.heroImage, styles.heroFallback]}>
            <Text style={{ color: "#999" }}>Sin fotos</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.details} contentContainerStyle={styles.detailsContent}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>

        <View style={styles.rowChips}>
          {row.time ? (
            <View style={styles.chip}>
              <Ionicons name="time-outline" size={16} color="#2e67ff" />
              <Text style={styles.chipText}>{row.time}</Text>
            </View>
          ) : null}
          {row.scheduleText ? (
            <View style={styles.chip}>
              <Ionicons name="calendar-outline" size={16} color="#2e67ff" />
              <Text style={styles.chipText}>{row.scheduleText}</Text>
            </View>
          ) : null}
        </View>

        {row.location?.name ? (
          <LocationInfo 
            locationName={row.location.name}
            onNavigatePress={openMaps}
          />
        ) : null}

        {row.description && (
          <>
            <Text style={styles.sectionHeader}>Descripción</Text>
            <Text style={styles.description}>{row.description}</Text>
          </>
        )}

        <View style={{ marginTop: 12 }}>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => setShowCreateReview(true)}>
            <Text style={styles.primaryBtnText}>Añadir reseña</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveRow} onPress={() => setSaved((s) => !s)}>
            <Ionicons name={saved ? "bookmark" : "bookmark-outline"} size={20} color="#3c3c43" />
            <Text style={styles.saveText}>{saved ? "Guardado" : "Guardar"}</Text>
          </TouchableOpacity>
        </View>

        {/* Segmented: Reseñas | Fotos */}
        <View style={styles.segmented}>
          <TouchableOpacity
            style={[styles.segment, tab === "reviews" && styles.segmentActive]}
            onPress={() => setTab("reviews")}
          >
            <Text style={[styles.segmentText, tab === "reviews" && styles.segmentTextActive]}>
              Reseñas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segment, tab === "photos" && styles.segmentActive]}
            onPress={() => setTab("photos")}
          >
            <Text style={[styles.segmentText, tab === "photos" && styles.segmentTextActive]}>
              Fotos
            </Text>
          </TouchableOpacity>
        </View>

        {/* TODO: contenido de cada tab (placeholder por ahora) */}
        {tab === "reviews" ? (
          reviewsLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2e67ff" />
            </View>
          ) : reviews.length > 0 ? (
            <View style={styles.reviewsList}>
              {reviews.map((review) => (
                <View key={review.id} style={styles.reviewItem}>
                  <Text style={styles.reviewRating}>⭐ {review.rating}</Text>
                  <Text style={styles.reviewComment}>{review.comment || ''}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="chatbox-outline" size={48} color="#ccc" />
              <Text style={styles.placeholderText}>
                Aún no hay reseñas.{'\n'}¡Sé el primero en compartir tu experiencia!
              </Text>
            </View>
          )
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>TODO: grilla de fotos acá</Text>
          </View>
         )}

       </ScrollView>

       <ReviewCreator
         visible={showCreateReview}
         onClose={() => setShowCreateReview(false)}
         onSubmit={handleReviewSubmit}
         experienceId={id}
       />
     </View>
   );
 };

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  // HERO
  hero: { width: SCREEN_WIDTH, height: HERO_HEIGHT, backgroundColor: "#000" },
  heroImage: { width: SCREEN_WIDTH, height: HERO_HEIGHT },
  heroFallback: { justifyContent: "center", alignItems: "center", backgroundColor: "#eee" },

  closeBtn: {
    position: "absolute",
    top: 30,
    right: 14,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    padding: 6,
  },
  closeBtnInline: { marginTop: 10, padding: 8 },

  dots: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.4)" },
  dotActive: { backgroundColor: "#fff" },

  // DETALLE
  details: { flex: 1 },
  detailsContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },

  title: { fontSize: 28, fontWeight: "800", color: "#111", marginBottom: 12 },

  rowChips: { flexDirection: "row", gap: 10, flexWrap: "wrap", marginBottom: 10 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#E6F0FF",
  },
  chipText: { marginLeft: 6, color: "#2e67ff", fontWeight: "600" },
  primaryBtn: {
    backgroundColor: "#2e67ff",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryBtnText: { color: "#fff", fontSize: 17, fontWeight: "700" },

  saveRow: { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "center", marginTop: 12 },
  saveText: { fontSize: 16, color: "#222" },

  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  loadingText: { marginTop: 8, color: "#666" },
  error: { color: "#cc0000" },
  backText: { color: "#2e67ff", fontSize: 16, fontWeight: "600" },

  sectionHeader: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
    marginTop: 12,
    marginBottom: 6,
  },
  description: {
    fontSize: 16,
    color: "#333",
    lineHeight: 22,
  },
  segmented: {
    flexDirection: "row",
    backgroundColor: "#E6F0FF",
    borderRadius: 999,
    padding: 4,
    marginTop: 18,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
  },
  segmentActive: { backgroundColor: "#2e67ff" },
  segmentText: { fontSize: 16, fontWeight: "700", color: "#2e67ff" },
  segmentTextActive: { color: "#fff" },
  
  placeholder: {
    paddingVertical: 24,
    alignItems: "center",
  },
  placeholderText: {
    fontSize: 14,
    color: "#666",
  },

  // Reviews hecho asi nomas rapidito
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  reviewsList: {
    marginTop: 16,
    gap: 12,
  },
  reviewItem: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  reviewRating: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
    marginBottom: 8,
  },
  reviewComment: {
    fontSize: 15,
    color: '#333',
    lineHeight: 21,
  },
});

export default ExperienceDetails;
