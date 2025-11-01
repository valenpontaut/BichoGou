import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../shared/components';
import { PostCreator } from '../features/camera';
import { usePet } from '../features/pet/context/PetContext';
import { PetVisual } from '../features/pet/components/PetVisual';
import { auth, signOut, onAuthStateChanged } from '../lib/firebase';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import BichoGouLogo from '../styles/logo';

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

  const handlePostCreated = (post: Post) => {
    console.log('Nueva publicación creada:', post);
    setPosts(prevPosts => [post, ...prevPosts]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={{ padding: 10}}><BichoGouLogo size={27} /></View>
          {onLogout && (
            <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
              <Ionicons name="log-out-outline" size={24} color="#666" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.welcomeText}>
            Bienvenido a tu compañero de experiencias virtual 🐾
          </Text>

        </View>
        {/* Welcome banner with user's pet integrated */}
        <View style={styles.welcomeBanner}>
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
          
          
          <View style={styles.welcomeTextWrap}>
            <Text style={styles.welcomeTextSmall}>¡Hola {pet?.name ?? ''}!</Text>
            <Text style={styles.infoTextSmall}>Tu mascota está lista para ayudarte a crear una publicación.</Text>
            {/* <Button title="Crear publicación" onPress={() => setShowPostCreator(true)} /> */}
          </View>


          
        </View>

        {/* Botón para crear publicación */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📸 Crear Publicación</Text>
          <Button 
            title="Nueva Publicación con Foto" 
            onPress={() => setShowPostCreator(true)}
          />
          {posts.length > 0 && (
            <Text style={styles.postCount}>
              {posts.length} publicación{posts.length !== 1 ? 'es' : ''} creada{posts.length !== 1 ? 's' : ''}
            </Text>
          )}
        </View>
      <Text style={styles.infoText}>
          Usa la navegación inferior para explorar las diferentes secciones de la app.
      </Text>
      </View>
      <PostCreator
        visible={showPostCreator}
        onClose={() => setShowPostCreator(false)}
        onPostCreated={handlePostCreated}
      />
    </View>
    
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.mainBackground,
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
  sectionTitle: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.boldText,
    marginBottom: SPACING.sm,
    color: COLORS.text,
  },
  postCount: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.primary,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.boldText,
    color: COLORS.mainText,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  infoText: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 24,
  },
  welcomeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondaryBackground,
    padding: SPACING.md,
    borderRadius: 12,
    marginBottom: SPACING.md,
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
  welcomeTextWrap: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  welcomeTextSmall: {
    fontSize: FONT_SIZE.Regular1,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.mainText,
    marginBottom: 6,
  },
  infoTextSmall: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
});