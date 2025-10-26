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
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import type { FlatListProps } from "react-native";
import { Ionicons } from "@expo/vector-icons";
// ⬇️ Ajusta esta ruta si es necesario (../services/experiences es lo usual)
import { ExperienceDoc, fetchExperienceById } from "../../services/experiences";
import { StarRating } from "./StarRating";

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
  const [reviewData, setReviewData] = useState({
    rating: 0,
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);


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

  const handleCreateReview = async () => {
    if (reviewData.rating === 0) {
      Alert.alert('Error', 'Por favor selecciona una calificación');
      return;
    }

    setSubmitting(true);

    try {
      // Simular envío de reseña
      const newReview = {
        id: Date.now().toString(),
        experienceId: id,
        userName: 'Usuario en sesión', // Esto vendría del usuario autenticado
        rating: reviewData.rating,
        comment: reviewData.comment.trim(),
        date: new Date().toISOString().split('T')[0],
        photos: [],
      };

      // Simular delay de red
      await new Promise(resolve => setTimeout(resolve, 1000));

      Alert.alert(
        '¡Reseña creada!',
        'Tu reseña ha sido agregada exitosamente',
        [
          {
            text: 'OK',
            onPress: () => {
              setShowCreateReview(false);
              setReviewData({ rating: 0, comment: '' });
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear la reseña. Inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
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
          <View style={{ marginTop: 8 }}>
            <View style={styles.rowIconText}>
              <Ionicons name="location-outline" size={18} color="#3c3c43" />
              <Text style={styles.location}>{row.location.name}</Text>
            </View>
            <TouchableOpacity onPress={openMaps} style={styles.rowIconText} accessibilityRole="link">
              <Ionicons name="navigate-outline" size={18} color="#2e67ff" />
              <Text style={styles.link}>Cómo llegar</Text>
            </TouchableOpacity>
          </View>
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
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>TODO: listar reseñas acá</Text>
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>TODO: grilla de fotos acá</Text>
          </View>
         )}

       </ScrollView>

       {/* Modal para crear reseña */}
       <Modal
         visible={showCreateReview}
         animationType="slide"
         presentationStyle="pageSheet"
       >
         <KeyboardAvoidingView 
           style={styles.modalContainer} 
           behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
         >
           <View style={styles.modalHeader}>
             <TouchableOpacity
               onPress={() => setShowCreateReview(false)}
               style={styles.modalCloseButton}
             >
               <Ionicons name="close" size={24} color="#666" />
             </TouchableOpacity>
             <View style={styles.modalPlaceholder} />
             <View style={styles.modalPlaceholder} />
           </View>

           <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
             <View style={styles.modalHeaderContent}>
               <Text style={styles.modalHeaderTitle}>¿Cómo fue tu experiencia?</Text>
               <Text style={styles.modalHeaderSubtitle}>Tu opinión ayuda a otros usuarios</Text>
             </View>

             <View style={styles.modalSection}>
               <StarRating
                 rating={reviewData.rating}
                 onRatingChange={(rating) => setReviewData({ ...reviewData, rating })}
                 size={40}
                 color="#FFD700"
               />
               {reviewData.rating > 0 && (
                 <Text style={styles.modalRatingText}>
                   {reviewData.rating === 1 && 'Muy malo'}
                   {reviewData.rating === 2 && 'Malo'}
                   {reviewData.rating === 3 && 'Regular'}
                   {reviewData.rating === 4 && 'Bueno'}
                   {reviewData.rating === 5 && 'Excelente'}
                 </Text>
               )}
             </View>

             <View style={styles.modalSection}>
               <TextInput
                 style={[styles.modalTextInput, styles.modalCommentInput]}
                 value={reviewData.comment}
                 onChangeText={(text) => setReviewData({ ...reviewData, comment: text })}
                 placeholder="¿Qué te pareció esta experiencia? Comparte detalles que puedan ayudar a otros..."
                 multiline
                 numberOfLines={4}
                 maxLength={500}
               />
               <Text style={styles.modalCharacterCount}>{reviewData.comment.length}/500</Text>
             </View>
           </ScrollView>

           <View style={styles.modalFooter}>
             <TouchableOpacity
               style={styles.modalCancelButton}
               onPress={() => setShowCreateReview(false)}
               disabled={submitting}
             >
               <Text style={styles.modalCancelButtonText}>Cancelar</Text>
             </TouchableOpacity>
             <TouchableOpacity
               style={[
                 styles.modalSubmitButton,
                 (submitting || reviewData.rating === 0) && styles.modalSubmitButtonDisabled
               ]}
               onPress={handleCreateReview}
               disabled={submitting || reviewData.rating === 0}
             >
               <Text style={styles.modalSubmitButtonText}>
                 {submitting ? "Creando..." : "Crear Reseña"}
               </Text>
             </TouchableOpacity>
           </View>
         </KeyboardAvoidingView>
       </Modal>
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

  rowIconText: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  location: { fontSize: 16, color: "#333" },
  link: { fontSize: 16, color: "#2e67ff", fontWeight: "600" },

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

  // MODAL STYLES
  modalContainer: { flex: 1, backgroundColor: "#FFFFFF" },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalCloseButton: { padding: 8 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#000000' },
  modalPlaceholder: { width: 40 },
  modalContent: { flex: 1, paddingHorizontal: 20 },
  modalHeaderContent: {
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 4,
  },
  modalHeaderTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalHeaderSubtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
  },
  modalSection: { marginBottom: 16 },
  modalSectionTitle: { fontSize: 18, fontWeight: '600', color: '#000000', marginBottom: 12 },
  modalSectionSubtitle: { fontSize: 14, color: '#666666', marginBottom: 16 },
  modalTextInput: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  modalCommentInput: { height: 120, textAlignVertical: 'top' },
  modalCharacterCount: { fontSize: 12, color: '#999999', textAlign: 'right', marginTop: 4 },
  modalRatingText: { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#2e67ff', 
    textAlign: 'center', 
    marginTop: 12,
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFFFFF',
  },
  modalCancelButtonText: { fontSize: 16, fontWeight: '600', color: '#666666' },
  modalSubmitButton: {
    flex: 1,
    backgroundColor: '#2e67ff',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#2e67ff',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalSubmitButtonDisabled: { 
    backgroundColor: '#CCCCCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  modalSubmitButtonText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});

export default ExperienceDetails;
