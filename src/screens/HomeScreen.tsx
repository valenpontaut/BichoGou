import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExperienceCardProps, ExperienceMiniCardProps, ExperiencesList } from '../shared/components';
import { usePet } from '../features/pet/context/PetContext';
import { PetVisual } from '../features/pet/components/PetVisual';
import { auth, signOut, onAuthStateChanged } from '../lib/firebase';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import BichoGouLogo from '../styles/logo';
import GridBackground from '../shared/components/gridBackgraound';
import { Card, CardVariants } from '../shared/components/Card';
import { fetchSavedExperiencesForUser } from '../services/experiences';

interface Post {
  id: string;
  title: string;
  description: string;
  imageUri: string;
  timestamp?: Date;
}

interface HomeScreenProps {
  onLogout?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onLogout }) => {
  const { pet } = usePet();
  const [tab, setTab] = useState<"events" | "saved" | "suggestions">("saved");
  const [savedExperiences, setSavedExperiences] = useState<ExperienceCardProps[]>([]);
  const [loading, setLoading] = useState(false);

  const savedEvents: ExperienceCardProps[] = [];
  const suggestions: ExperienceCardProps[] = [];

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) onLogout?.();
    });
    return () => unsub();
  }, [onLogout]);

  useEffect(() => {
    const loadSavedExperiences = async () => {
      const user = auth.currentUser;
      if (user) {
        setLoading(true);
        try {
          const experiences = await fetchSavedExperiencesForUser(user.uid);
          // Map ExperienceDoc to ExperienceCardProps
          const mappedExperiences: ExperienceMiniCardProps[] = experiences.map(exp => ({
            id: exp.id,
            title: exp.title,
            imageUri: exp.thumbnailUrl || exp.photos?.[0],
          }));
          setSavedExperiences(mappedExperiences);
        } catch (error) {
          console.error('Error loading saved experiences:', error);
          Alert.alert('Error', 'No se pudieron cargar las experiencias guardadas');
        } finally {
          setLoading(false);
        }
      }
    };

    loadSavedExperiences();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth); // el listener de arriba hará onLogout cuando user==null
    } catch (e: any) {
      console.log('signOut error:', e?.code, e?.message);
      Alert.alert('No se pudo cerrar sesión', 'Intentá de nuevo.');
    }
  };

  

  return (
    <GridBackground>
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.headerText}>🐾</Text>
            <View style={{ padding: 10}}><BichoGouLogo size={27} /></View>
            {onLogout && (
              <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                <Ionicons name="log-out-outline" size={24} color={COLORS.greyText} />
              </TouchableOpacity>
            )}
          </View>

          
          <Card
            {...CardVariants.medium}
            style={styles.petCard}
            backgroundColor={COLORS.secondaryBackground}
            onPress={() => {}} // Capaz se puede agregar alguna moneria de la mascota??
            pressable={false}
          >
          {/* Welcome banner with user's pet integrated */}
            <View style={styles.petBanner}>
              <View style={styles.petPreview}>
                {/* scale down PetVisual so it fits nicely in the banner */}
                <View style={styles.petScaleWrap}>
                  <PetVisual
                    type={(pet?.type as any) ?? 'bear'}
                    happiness={pet?.happiness}
                    energy={pet?.energy}
                    mood={pet?.mood as any}
                    interactive={false}
                  />
                </View>
              </View>
              
              
              <View style={styles.petWrap}>
                <Text style={styles.petWelcomeText}>¡Hola {pet?.name ?? ''}!</Text>
                <Text style={styles.petInfoText}>Tu mascota está lista para sacarte a pasear!</Text>
              </View>

            </View>
          </Card>

          <View style={styles.newsSection}>
            {/* Segmented: Eventos | Guardados | Sugerencias */}
            <View style={styles.segmented}>
              <TouchableOpacity
                style={[styles.segment, tab === "events" && styles.segmentActive]}
                onPress={() => setTab("events")}
              >               
                <Ionicons name={tab === "events" ? "alarm-outline" : "alarm-sharp"} size={35} color={COLORS.mainText} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segment, tab === "saved" && styles.segmentActive]}
                onPress={() => setTab("saved")}
              >
                <Ionicons name={tab === "saved" ? "bookmark-outline" : "bookmark"} size={35} color={COLORS.mainText} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segment, tab === "suggestions" && styles.segmentActive]}
                onPress={() => setTab("suggestions")}
              >
                <Ionicons name={tab === "suggestions" ? "paw-outline" : "paw"} size={35} color={COLORS.mainText} />
              </TouchableOpacity>
            </View>

            {/* Contenido según la pestaña seleccionada */}
            <View style={styles.tabContent}>
              {tab === "events" && (
                <View style={{flex: 1}}>
                  <Text style={styles.sectionTitle}>No te pierdas tus próximos eventos!</Text>
                  <ExperiencesList
                    variant="mini"
                    experiences={savedEvents}
                    refreshing={false}
                    onRefresh={() => {}}
                  />
                </View>
              )}
              
              {tab === "saved" && (
                <View style={{flex: 1}}>
                  <Text style={styles.sectionTitle}>Tus experiencas favoritas te están esperando...</Text>
                  <ExperiencesList
                    variant="mini"
                    experiences={savedExperiences}
                    refreshing={loading}
                    onRefresh={() => {}}
                  />
                </View>
              )}
              
              {tab === "suggestions" && (
                <View style={{flex: 1}}>
                  <Text style={styles.sectionTitle}>Y si hoy salimos a descubrir el mundo?</Text>
                  <ExperiencesList
                    variant="mini"
                    experiences={suggestions}
                    refreshing={false}
                    onRefresh={() => {}}
                  />
                </View>
              )}
            </View>
          </View>
        </View>
      </View>
    </GridBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingTop: 60,
  },
  title: {
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.titles,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    color: COLORS.mainText,
  },
  logoutButton: {
    padding: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.xl,
  },
  headerText: {
    fontSize: FONT_SIZE.Title2,
    alignItems: 'flex-start',
  },
  petCard: {
    opacity: 0.95,
    marginBottom: SPACING.lg,
  },
  petBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: 12,
  },
  petPreview: {
    width: 110,
    height: 110,
    justifyContent: 'center',
    alignItems: 'center',
  },
  petScaleWrap: {
    transform: [{ scale: 0.35 }],
  },
  petWrap: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  petWelcomeText: {
    fontSize: FONT_SIZE.Title2,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.mainText,
    marginBottom: 6,
  },
  petInfoText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  newsSection: {
    flex: 1,
    paddingTop: SPACING.xxl,
  },
  segmented: {
    flexDirection: "row",
    backgroundColor: COLORS.primary + '20',
    borderRadius: 999,
    padding: 5,
  },
  segment: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: 999,
    alignItems: "center",
  },
  segmentActive: { 
    backgroundColor: COLORS.secondaryBackground 
  },
  tabContent: {
    flex: 1,
    marginTop: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.primary,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
    textAlign: 'center',
  }
});