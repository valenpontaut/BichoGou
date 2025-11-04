import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExperienceCardProps, ExperiencesList } from '../shared/components';
import { usePet } from '../features/pet/context/PetContext';
import { PetVisual } from '../features/pet/components/PetVisual';
import { auth, signOut, onAuthStateChanged } from '../lib/firebase';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import BichoGouLogo from '../styles/logo';
import GridBackground from '../shared/components/gridBackgraound';
import { Card, CardVariants } from '../shared/components/Card';

interface Post {
  id: string;
  title: string;
  description: string;
  imageUri: string;
  timestamp: Date;
}

interface HomeScreenProps {
  onLogout?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onLogout }) => {
  const [showPostCreator, setShowPostCreator] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const { pet } = usePet();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) onLogout?.();
    });
    return () => unsub();
  }, [onLogout]);

  const handleLogout = async () => {
    try {
      await signOut(auth); // el listener de arriba hará onLogout cuando user==null
    } catch (e: any) {
      console.log('signOut error:', e?.code, e?.message);
      Alert.alert('No se pudo cerrar sesión', 'Intentá de nuevo.');
    }
  };

  const savedEvents: ExperienceCardProps[] = [];
  const savedExperiences: ExperienceCardProps[] = [];
  const suggestions: ExperienceCardProps[] = [];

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
                  />
                </View>
              </View>
              
              
              <View style={styles.petWrap}>
                <Text style={styles.petWelcomeText}>¡Hola {pet?.name ?? ''}!</Text>
                <Text style={styles.petInfoText}>Tu mascota está lista para sacarte a pasear!</Text>
                {/* <Button title="Crear publicación" onPress={() => setShowPostCreator(true)} /> */}
              </View>

            </View>
          </Card>

          <View style={styles.newsSection}>
            <View style={styles.sectionTitle}>
              <Text style={styles.subtitle}>No olvides tus próximos eventos!</Text>
              <TouchableOpacity onPress={() => {}} ><Text style={styles.arrow}>→</Text></TouchableOpacity>
            </View>
            <ExperiencesList
              experiences={savedEvents}
              refreshing={false}
              onRefresh={() => {}}
            />

            <View style={styles.sectionTitle}>
              <Text style={styles.subtitle}>Tienes experiencias esperándote</Text>
              <TouchableOpacity onPress={() => {}} ><Text style={styles.arrow}>→</Text></TouchableOpacity>
            </View>
            <ExperiencesList
              experiences={savedExperiences}
              refreshing={false}
              onRefresh={() => {}}
            />

            <View style={styles.sectionTitle}>
              <Text style={styles.subtitle}>{pet?.name ?? 'tu mascota'} te invita a explorar</Text>
              <TouchableOpacity onPress={() => {}} ><Text style={styles.arrow}>→</Text></TouchableOpacity>
            </View>
            <ExperiencesList
              experiences={suggestions}
              refreshing={false}
              onRefresh={() => {}}
            />
          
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
  section: {
    marginBottom: SPACING.xl,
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
    paddingTop: SPACING.sm,
  },
  sectionTitle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    marginBottom: SPACING.sm,
    paddingRight: SPACING.sm,
  },
  arrow: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.titles,
    color: COLORS.primary,
    marginBottom: SPACING.sm,
    paddingRight: SPACING.sm,
  },
});