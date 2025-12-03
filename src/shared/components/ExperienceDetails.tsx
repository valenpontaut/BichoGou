// src/screens/ExperienceDetails.tsx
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
  BackHandler,
  Modal,
  TextInput,
  Button,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import type { FlatListProps } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ExperienceDoc, fetchExperienceById, getImageUrls, toggleSavedExperience, completeExperienceWithCode, CompletionResult } from "../../services/experiences";
import { usePet } from '../../features/pet/context/PetContext';
import CompletionCongrats from './CompletionCongrats';
import { auth, db, doc, getDoc, onSnapshot, onAuthStateChanged } from "../../lib/firebase";
import { ReviewCreator } from "./ReviewCreator";
import { ReviewCard } from "./ReviewCard";
import { LocationInfo } from "./LocationInfo";
import AppAlert from './AppAlert';
import { UserReview, fetchReviews, subscribeReviews } from "../../services/reviews";
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING, THEME_COLORS } from "../../styles/theme";
import { PixelButton } from "./PixelButton";
import { PixelSegmentation } from "../../styles/PixelSegmentation";
import { useTheme } from "../../features/pet/hooks/useTheme";
import { PixelFrame } from "../../styles/PixelFrame";

type Props = { id: string; onBack?: () => void; visible: boolean; };

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HERO_HEIGHT = 280;
const AUTOPLAY_MS = 3000;
const GRID_ITEM_SIZE = (SCREEN_WIDTH - SPACING.lg * 2) / 3;

export const ExperienceDetails: React.FC<Props> = ({ id, onBack, visible }) => {
  const [row, setRow] = useState<ExperienceDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [photos, setPhotos] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"reviews" | "photos">("reviews");
  const [showCreateReview, setShowCreateReview] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [completing, setCompleting] = useState(false);
  const [appAlertVisible, setAppAlertVisible] = useState(false);
  const [appAlertTitle, setAppAlertTitle] = useState('');
  const [appAlertMessage, setAppAlertMessage] = useState('');
  const [showCongratsModal, setShowCongratsModal] = useState(false);
  const [congratsData, setCongratsData] = useState<CompletionResult | null>(null);
  const { setPet } = usePet();

  const onReturn = () => {
    onBack?.();
    sub.remove();
    return true;
  };
  const sub = BackHandler.addEventListener('hardwareBackPress', onReturn);

  // carrusel
  const flatRef = useRef<FlatList<string>>(null);
  const indexRef = useRef(0);
  const [visibleIndex, setVisibleIndex] = useState(0);
  const theme2 = useTheme();

  useEffect(() => {
    let cancelled = false;

    const loadExperience = async () => {
      try {
        setLoading(true);
        const data = await fetchExperienceById(id);

        if (cancelled) {
          return;
        }

        setRow(data);

        if (!data) {
          setPhotos([]);
          return;
        }

        const photosFromDoc = Array.isArray(data.photos)
          ? data.photos.filter((url): url is string => typeof url === 'string' && url.length > 0)
          : [];

        let resolvedPhotos = photosFromDoc;

        if (resolvedPhotos.length === 0) {
          try {
            resolvedPhotos = await getImageUrls(id);
          } catch (error) {
            console.warn(`ExperienceDetails: no se pudieron obtener fotos de storage para ${id}`, error);
          }
        }

        if (resolvedPhotos.length === 0 && data.thumbnailUrl) {
          resolvedPhotos = [data.thumbnailUrl];
        }

        if (!cancelled) {
          setPhotos(resolvedPhotos);
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadExperience();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // autoplay + loop
  useEffect(() => {
    const total = photos.length;
    if (total < 2) return;
    const t = setInterval(() => {
      const next = (indexRef.current + 1) % total;
      flatRef.current?.scrollToIndex({ index: next, animated: true });
      indexRef.current = next;
      setVisibleIndex(next);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [photos.length]);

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

  // Formatear fecha y hora para eventos
  const formatEventDateTime = (isoString: string) => {
    const date = new Date(isoString);
    const dateStr = date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const timeStr = date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return { date: dateStr, time: timeStr };
  };

  const isEvent = row?.type?.type === "evento";
  const eventStartInfo = isEvent && row.startTime ? formatEventDateTime(row.startTime) : null;
  const eventEndInfo = isEvent && row.endTime ? formatEventDateTime(row.endTime) : null;

  // Verificar si las fechas son iguales (mismo día)
  const sameDate = isEvent && row.startTime && row.endTime ? (() => {
    const start = new Date(row.startTime);
    const end = new Date(row.endTime);
    return start.toDateString() === end.toDateString();
  })() : false;

  const openMaps = () => {
    // Abrir Google Maps con el nombre de la ubicación o coordenadas
    if (row?.location?.lat && row?.location?.long) {
      const url = `https://www.google.com/maps/search/?api=1&query=${row.location.lat},${row.location.long}`;
      Linking.openURL(url).catch(() => { });
    } else if (row?.location?.name) {
      const q = encodeURIComponent(row.location.name);
      const url = `https://www.google.com/maps/search/?api=1&query=${q}`;
      Linking.openURL(url).catch(() => { });
    }
  };

  // Reviews

  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsFetched, setReviewsFetched] = useState<boolean>(false);
  const [reviewsPhotos, setReviewsPhotos] = useState<string[]>([]);
  const [reviewsPhotosLoading, setReviewsPhotosLoading] = useState(false);

  // Track saved state from Firestore. Use onAuthStateChanged so we update when
  // the user logs in/out, and subscribe to the user's document for live updates.
  useEffect(() => {
    let mounted = true;
    let unsubSnapshot: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubSnapshot) {
        try { unsubSnapshot(); } catch { };
        unsubSnapshot = null;
      }

      if (!user) {
        if (mounted) {
          setSaved(false);
          setCompleted(false);
        }
        return;
      }

      const uid = user.uid;
      try {
        const snap = await getDoc(doc(db, "users", uid));
        if (!mounted) return;
        const data: any = snap.exists() ? snap.data() : {};
        const arr: string[] = Array.isArray(data.savedExperiences) ? data.savedExperiences : [];
        const rawCompleted: any[] = Array.isArray(data.completedExperiences) ? data.completedExperiences : [];
        const completedArr: string[] = rawCompleted.map(x => (typeof x === 'string' ? x : (x && x.id ? String(x.id) : null))).filter(Boolean) as string[];
        setSaved(arr.includes(id));
        setCompleted(completedArr.includes(id));
      } catch (e) {
        console.warn('No se pudo leer saved/completedExperiences', e);
      }

      unsubSnapshot = onSnapshot(doc(db, "users", uid), (snap) => {
        if (!mounted) return;
        const d: any = snap.exists() ? snap.data() : {};
        const arr: string[] = Array.isArray(d.savedExperiences) ? d.savedExperiences : [];
        const rawCompleted: any[] = Array.isArray(d.completedExperiences) ? d.completedExperiences : [];
        const completedArr: string[] = rawCompleted.map(x => (typeof x === 'string' ? x : (x && x.id ? String(x.id) : null))).filter(Boolean) as string[];
        setSaved(arr.includes(id));
        setCompleted(completedArr.includes(id));
      });
    });

    return () => {
      mounted = false;
      try { unsubAuth(); } catch { };
      if (unsubSnapshot) {
        try { unsubSnapshot(); } catch { };
      }
    };
  }, [id]);

  // Suscripción en tiempo real a reviews
  useEffect(() => {
    if (tab !== 'reviews' || !id) return;

    setReviewsLoading(true);

    const unsubscribe = subscribeReviews(id, (fetchedReviews) => {
      setReviews(fetchedReviews);
      setReviewsFetched(true);
      setReviewsLoading(false);
    });

    // Cleanup: cancelar suscripción al desmontar o cambiar de tab
    return () => unsubscribe();
  }, [tab, id]);

  // Suscripción en tiempo real a fotos
  useEffect(() => {
    if (tab !== 'photos' || !id) return;

    const loadPhotos = async () => {
      let fetchedReviews = reviews;
      if (!reviewsFetched) {
        fetchedReviews = await fetchReviews(id);
      }
      setReviewsPhotos(fetchedReviews.flatMap(r => r.photos || []));
      setReviewsPhotosLoading(false);
    };
    loadPhotos();
  }, [tab, id]);

  // Limpio las reviews cuando salgo
  useEffect(() => {
    if (!visible) {
      setReviewsFetched(false);
    }
  }, [visible]);

  const handleReviewSubmit = () => {
    // La suscripción actualizará automáticamente cuando se agregue la review
    console.log('Review creada - la lista se actualizará automáticamente');
  };



  const theme = THEME_COLORS[theme2];

  const header =
    <View style={styles.detailsContent}>
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>

      {/* Mostrar calificación general si existe */}
      {typeof row?.rating === 'number' && Number.isFinite(row.rating) && (
        <View style={styles.ratingContainer}>
          <View style={styles.ratingStars}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Ionicons
                key={i}
                name={i < Math.round(row.rating ?? 0) ? 'star' : 'star-outline'}
                size={16}
                color={COLORS.highlights}
                style={{ marginRight: 4 }}
              />
            ))}
          </View>
          <Text style={styles.ratingText}>
            {Number.isFinite(row.rating) ? row.rating.toFixed(1) : String(row.rating)}{row.reviewsCount ? ` · (${row.reviewsCount})` : ''}
          </Text>
        </View>
      )}

      {row?.description && (
        <>
          <Text style={styles.sectionHeader}>Descripción</Text>
          <Text style={styles.description}>{row.description}</Text>
        </>
      )}

      {/* Mostrar información de fechas y horas si es un evento */}
      {isEvent && eventStartInfo && eventEndInfo ? (
        <View style={styles.eventInfoContainer}>
          <Text style={styles.eventSectionTitle}>Información del evento</Text>

          {/* Sección de Fechas */}
          <View style={styles.eventDateSection}>
            <View style={styles.eventDateRow}>
              <Ionicons name="calendar-outline" size={18} color={theme.primary} />
              {sameDate ? (
                <Text style={styles.eventDateText}>{eventStartInfo.date}</Text>
              ) : (
                <View style={styles.eventDatesContainer}>
                  <View style={styles.eventDateItem}>
                    <Text style={styles.eventDateLabel}>Inicio:</Text>
                    <Text style={styles.eventDateText}>{eventStartInfo.date}</Text>
                  </View>
                  <View style={styles.eventDateItem}>
                    <Text style={styles.eventDateLabel}>Fin:</Text>
                    <Text style={styles.eventDateText}>{eventEndInfo.date}</Text>
                  </View>
                </View>
              )}
            </View>
          </View>

          {/* Sección de Horas */}
          <View style={styles.eventTimeSection}>
            <View style={styles.eventTimeRow}>
              <View style={styles.eventTimeItem}>
                <View style={styles.eventTimeHeader}>
                  <Ionicons name="play-circle-outline" size={18} color={theme.primary} />
                  <Text style={styles.eventTimeLabel}>Hora de inicio</Text>
                </View>
                <Text style={styles.eventTimeText}>{eventStartInfo.time}</Text>
              </View>

              <View style={styles.eventTimeItem}>
                <View style={styles.eventTimeHeader}>
                  <Ionicons name="stop-circle-outline" size={18} color={theme.primary} />
                  <Text style={styles.eventTimeLabel}>Hora de fin</Text>
                </View>
                <Text style={styles.eventTimeText}>{eventEndInfo.time}</Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.rowChips}>
          {row?.time ? (
            <View style={styles.chip}>
              <Ionicons name="time-outline" size={16} color={COLORS.primary} />
              <Text style={styles.chipText}>{row?.time}</Text>
            </View>
          ) : null}
          {row?.scheduleText ? (
            <View style={styles.chip}>
              <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
              <Text style={styles.chipText}>{row.scheduleText}</Text>
            </View>
          ) : null}
        </View>
      )}

      {row?.location?.name ? (
        <LocationInfo
          locationName={row.location.name}
          onNavigatePress={openMaps}
        />
      ) : null}

      <View style={{ alignItems: 'center', marginTop: SPACING.md }}>
        <TouchableOpacity
          style={styles.saveRow}
          onPress={async () => {
            const user = auth.currentUser;
            if (!user) {
              console.warn('Usuario no autenticado - no se puede guardar');
              return;
            }
            if (saving) return;
            setSaving(true);
            try {
              const nowSaved = await toggleSavedExperience(user.uid, id);
              setSaved(nowSaved);
            } catch (e) {
              console.warn('Error guardando experiencia', e);
            } finally {
              setSaving(false);
            }
          }}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color={COLORS.mainText} />
          ) : (
            <Ionicons name={saved ? "bookmark" : "bookmark-outline"} size={20} color={COLORS.mainText} />
          )}
          <Text style={styles.saveText}>{saved ? "Guardado" : "Guardar"}</Text>
        </TouchableOpacity>

      </View>

      {/* Segmented: Reseñas | Fotos */}
      <PixelSegmentation
        theme={theme2}
        tabs={["reviews", "photos"]}
        labels={["Reseñas", "Fotos"]}
        selected={tab}
        onPress={setTab}
      />
    </View>;

  /* ver fotos */
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [imageViewerIndex, setImageViewerIndex] = useState(0);

  const openImageViewer = (index: number) => () => {
    setImageViewerIndex(index);
    setImageViewerVisible(true);
  };

  const closeImageViewer = () => setImageViewerVisible(false);

  const showPrevImage = () => {
    setImageViewerIndex((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const showNextImage = () => {
    setImageViewerIndex((prev) => (prev < reviewsPhotos.length - 1 ? prev + 1 : prev));
  };


  if (loading) {
    return (
      <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.center}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Cargando...</Text>
        </View>
      </Modal>
    );
  }

  if (!row) {
    return (
      <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.center}>
          <Text style={styles.error}>No se encontró la experiencia.</Text>
          {onBack && (
            <TouchableOpacity onPress={onReturn} style={styles.closeBtnInline}>
              <Text style={styles.backText}>Volver</Text>
            </TouchableOpacity>
          )}
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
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
              <Ionicons name="close" size={30} color={COLORS.mainBackground} />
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
              <Text style={{ color: COLORS.text, fontFamily: FONT_FAMILY.regularText }}>Sin fotos</Text>
            </View>
          )}
        </View>

        {/* Header + Reviews | Photos */}
        {tab === "reviews" ? (
          reviewsLoading ? (
            <View style={styles.placeholderContainer}>
              {header}
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
              </View>
            </View>
          ) : (
              <FlatList
                key={"reviews"}
                data={reviews}
                keyExtractor={(review) => review.id}
                renderItem={({ item }) => (
                  <View style={styles.reviewItem}>
                    <ReviewCard review={item} />
                  </View>
                )}
                ListEmptyComponent={
                  <View style={styles.placeholder}>
                    <Ionicons name="chatbox-outline" size={48} color={COLORS.text} />
                    <Text style={styles.placeholderText}>
                      Aún no hay reseñas.{'\n'}¡Sé el primero en compartir tu experiencia!
                    </Text>
                  </View>
                }
                ListHeaderComponent={header}
                contentContainerStyle={styles.placeholderContainerReviews}
              />
          )
        ) : (
          reviewsPhotosLoading ? (
            <View style={styles.placeholderContainer}>
              {header}
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
              </View>
            </View>
          ) : (
            <FlatList
              key={"photos"}
              data={reviewsPhotos}
              keyExtractor={(item, idx) => `${item}-${idx}`}
              numColumns={3}
              renderItem={({ item, index }) => (
                <View style={styles.gridItem}>
                  <TouchableOpacity
                    onPress={openImageViewer(index)}
                  >
                    <Image source={{ uri: item }} style={styles.gridImage} resizeMode="cover" />
                  </TouchableOpacity>
                </View>
              )}
              ListEmptyComponent={
                <View style={styles.placeholder}>
                  <Ionicons name="image-outline" size={48} color={COLORS.text} />
                  <Text style={styles.placeholderText}>No hay fotos disponibles.</Text>
                </View>
              }
              ListHeaderComponent={header}
              contentContainerStyle={styles.placeholderContainer}
            />
          )
        )}


        <ReviewCreator
          visible={showCreateReview}
          onClose={() => setShowCreateReview(false)}
          onSubmit={handleReviewSubmit}
          experienceId={id}
        />

        <Modal visible={imageViewerVisible} transparent animationType="fade">
          <View style={styles.imageViewerContainer}>
            <TouchableOpacity
              style={styles.closeImageViewerBtn}
              onPress={closeImageViewer}
              accessibilityLabel="Cerrar"
            >
              <Ionicons name="close" size={36} color="#fff" />
            </TouchableOpacity>

            <View style={styles.imageViewerControls}>

              <Image
                source={{ uri: reviewsPhotos[imageViewerIndex] }}
                style={styles.imageViewerImage}
                resizeMode="contain"
              />
              {/* Prev Button */}
              <TouchableOpacity
                onPress={showPrevImage}
                disabled={imageViewerIndex === 0}
                style={[styles.imageViewerPrevBtn, { opacity: imageViewerIndex === 0 ? 0.3 : 1 }]}
              >
                <Ionicons name="chevron-back" size={40} color="#fff" />
              </TouchableOpacity>

              {/* Next Button */}
              <TouchableOpacity
                onPress={showNextImage}
                disabled={imageViewerIndex === reviewsPhotos.length - 1}
                style={[styles.imageViewerNextBtn, { opacity: imageViewerIndex === reviewsPhotos.length - 1 ? 0.3 : 1, }]}
              >
                <Ionicons name="chevron-forward" size={40} color="#fff" />
              </TouchableOpacity>
            </View>
            <Text style={{ color: '#fff', marginTop: 12 }}>
              {imageViewerIndex + 1} / {reviewsPhotos.length}
            </Text>
          </View>
        </Modal>

        {/* Footer button */}
        <View style={styles.footerContainer} pointerEvents="box-none">
          {completed ? (
            <PixelButton
              theme={theme2}
              text={'DEJAR RESEÑA'}
              onPress={() => setShowCreateReview(true)}
              size={"m"}
            />
          ) : (
            <PixelButton
              theme={theme2}
              text={'COMPLETAR'}
              onPress={() => setShowCompleteModal(true)}
              size={"m"}
            />
          )}
        </View>

        <Modal visible={showCompleteModal} animationType="fade" transparent presentationStyle="overFullScreen">
          <View style={styles.modalBackdrop}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%', alignItems: 'center' }}>
              <View style={styles.completeModal}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Ingresá el código de finalización</Text>
                  <TouchableOpacity
                    onPress={() => { setShowCompleteModal(false); setCodeInput(''); }}
                    style={styles.modalCloseBtn}
                    hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
                  >
                    <Ionicons name="close" size={24} color={COLORS.mainText} />
                  </TouchableOpacity>
                </View>
                <PixelFrame theme={theme2} background={true}>
                  <TextInput
                    value={codeInput}
                    onChangeText={setCodeInput}
                    placeholder="Código (5 caracteres)"
                    style={styles.codeInput}
                    autoCapitalize="characters"
                    maxLength={10}
                  />
                </PixelFrame>
                <View style={{ alignItems: 'center', marginTop: SPACING.md }}>
                  <PixelButton
                    theme={theme2}
                    size={"m"}
                    disabled={completing}
                    text={completing ? 'VERIFICANDO...' : 'CONFIRMAR'}
                    onPress={async () => {
                      const user = auth.currentUser;
                        if (!user) {
                          setAppAlertTitle('Debes iniciar sesión');
                          setAppAlertMessage('Inicia sesión para completar la experiencia');
                          setAppAlertVisible(true);
                          return;
                        }
                        if (!codeInput.trim()) {
                          setAppAlertTitle('Código vacío');
                          setAppAlertMessage('Ingresá el código de finalización');
                          setAppAlertVisible(true);
                          return;
                        }
                      try {
                        setCompleting(true);
                        const result = await completeExperienceWithCode(user.uid, id, codeInput.trim());
                        setCompleting(false);
                        if (result && result.success) {
                          // Update PetContext immediately with the returned updatedPet (optimistic)
                          if (result.updatedPet) {
                            try { setPet(result.updatedPet); } catch (e) { /* non-fatal */ }
                          }
                          // show congrats screen with details
                          setCongratsData(result);
                          setShowCongratsModal(true);
                          setShowCompleteModal(false);
                          setCodeInput('');
                          setCompleted(true);
                        } else {
                          setAppAlertTitle('Código incorrecto');
                          setAppAlertMessage('El código ingresado no coincide');
                          setAppAlertVisible(true);
                        }
                      } catch (e) {
                        setCompleting(false);
                        console.warn('Error completando experiencia', e);
                        setAppAlertTitle('Error');
                        setAppAlertMessage('No se pudo completar la experiencia. Intentá de nuevo.');
                        setAppAlertVisible(true);
                      }
                    }}
                  />
                </View>
              </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>
        <AppAlert
          visible={appAlertVisible}
          title={appAlertTitle}
          message={appAlertMessage}
          onClose={() => setAppAlertVisible(false)}
        />
        <CompletionCongrats
          visible={showCongratsModal}
          onClose={() => { setShowCongratsModal(false); setCongratsData(null); }}
          awardedXp={congratsData?.awardedXp}
          newUserXp={congratsData?.newUserXp}
          pet={congratsData?.updatedPet}
          experienceTitle={row?.title}
          awardedCoins={congratsData?.awardedCoins}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.mainBackground },

  // HERO
  hero: { width: SCREEN_WIDTH, height: HERO_HEIGHT, backgroundColor: COLORS.shadow },
  heroImage: { width: SCREEN_WIDTH, height: HERO_HEIGHT },
  heroFallback: { justifyContent: "center", alignItems: "center", backgroundColor: COLORS.colorBackground },

  closeBtn: {
    position: "absolute",
    top: 30,
    right: 14,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    padding: SPACING.sm,
  },
  closeBtnInline: { marginTop: SPACING.sm, padding: SPACING.sm },

  dots: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.4)" },
  dotActive: { backgroundColor: COLORS.mainBackground },

  // DETALLE
  details: { flex: 1 },
  detailsContent: {
    paddingTop: SPACING.md,
  },
  title: {
    fontFamily: FONT_FAMILY.titles,
    fontSize: FONT_SIZE.Regular3,
    textTransform: 'uppercase',
    color: COLORS.mainText,
  },

  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  ratingStars: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  ratingText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.mainText,
  },

  rowChips: { flexDirection: "row", gap: SPACING.sm, flexWrap: "wrap", marginBottom: SPACING.sm },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.primary + '20',
  },
  chipText: {
    marginLeft: 6,
    color: COLORS.primary,
    fontFamily: FONT_FAMILY.highlightedText,
    fontSize: FONT_SIZE.Regular3
  },
  // Estilos para información de eventos
  eventInfoContainer: {
    backgroundColor: COLORS.primary + '10',
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  eventSectionTitle: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.mainText,
    marginBottom: SPACING.md,
  },
  // Estilos para sección de fechas
  eventDateSection: {
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primary + '20',
  },
  eventDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  eventDatesContainer: {
    flex: 1,
    gap: SPACING.sm,
  },
  eventDateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  eventDateLabel: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.text,
    minWidth: 50,
  },
  eventDateText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText,
    flex: 1,
  },
  // Estilos para sección de horas
  eventTimeSection: {
    marginTop: SPACING.sm,
  },
  eventTimeRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  eventTimeItem: {
    flex: 1,
    backgroundColor: COLORS.mainBackground,
    borderRadius: 8,
    padding: SPACING.sm,
  },
  eventTimeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  eventTimeLabel: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
  },
  eventTimeText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.text,
    textAlign: 'center',
  },
  saveRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    alignSelf: "center",
  },
  saveText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText
  },

  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: SPACING.md },
  loadingText: {
    marginTop: SPACING.sm,
    color: COLORS.text,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText
  },
  error: {
    color: COLORS.alert,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText
  },
  backText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.highlightedText
  },
  sectionHeader: {
    fontFamily: FONT_FAMILY.boldText,
    fontSize: FONT_SIZE.Regular3,
    color: COLORS.mainText,
    marginTop: SPACING.md,
  },
  description: {
    fontFamily: FONT_FAMILY.regularText,
    fontSize: FONT_SIZE.Regular3,
    color: COLORS.text,
    lineHeight: 22,
  },
  placeholder: {
    alignItems: "center",
    marginTop: SPACING.lg,
  },
  placeholderText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    textAlign: "center",
    width: "100%",
  },
  reviewsContainer: {
    alignItems: "stretch",
    padding: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  photosContainer: {
    padding: SPACING.lg,
    width: "100%",
    alignItems: "flex-start",
    justifyContent: "flex-start",
  },
  placeHolderPhotos: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  placeholderContainer: {
    padding: SPACING.md,
  },

  // Reviews hecho asi nomas rapidito
  loadingContainer: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  footerContainer: {
    position: 'absolute',
    bottom: 65,
    left: SPACING.md,
    right: SPACING.md,
    alignItems: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  completeModal: {
    backgroundColor: COLORS.mainBackground,
    padding: SPACING.md,
    borderRadius: 12,
    width: '90%',
    maxWidth: 420,
    alignItems: 'stretch',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  modalCloseBtn: {
    padding: 4,
    marginRight: SPACING.sm,
  },
  modalTitle: {
    flex: 1,
    fontFamily: FONT_FAMILY.highlightedText,
    fontSize: FONT_SIZE.Regular1,
    color: COLORS.mainText,
  },
  codeInput: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    color: COLORS.mainText,
  },
  reviewItem: {
    marginTop: SPACING.sm,
  },
  gridItem: {
    width: GRID_ITEM_SIZE,
    height: GRID_ITEM_SIZE,
    padding: 2,
  },
  gridImage: {
    width: "100%",
    height: "100%",
    borderRadius: 8
  },
  imageViewerContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeImageViewerBtn: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 2,
  },
  imageViewerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'center',
  },
  imageViewerImage: {
    width: SCREEN_WIDTH * 0.90,
    height: SCREEN_WIDTH * 0.90,
  },
  imageViewerPrevBtn: {
    position: 'absolute',
    left: 10,
    top: '50%',
    transform: [{ translateY: -20 }],
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 24,
    padding: 8,
  },
  imageViewerNextBtn: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: [{ translateY: -20 }],
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 24,
    padding: 8,
  },
  placeholderContainerReviews: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl * 2,
  },
});

export default ExperienceDetails;

