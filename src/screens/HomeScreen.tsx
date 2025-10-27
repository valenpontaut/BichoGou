import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../shared/components';
import { PostCreator } from '../features/camera';
import { usePet } from '../features/pet/context/PetContext';
import { PetVisual } from '../features/pet/components/PetVisual';
import { auth, signOut, onAuthStateChanged } from '../lib/firebase';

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
          <View>
            <Text style={styles.title}>BichoGou</Text>
          </View>
          {onLogout && (
            <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
              <Ionicons name="log-out-outline" size={24} color="#666" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.welcomeText}>
            Bienvenido a BichoGou, tu compañero de experiencias virtual 🐾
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
    backgroundColor: '#FFFFFF', // Fondo Blanco (según Figma)
  },
  content: {
    flex: 1,
    paddingHorizontal: 20, // Espaciado lateral
    paddingTop: 60,
  },
  title: {
    fontSize: 24, // Título un poco más grande
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#000000', // Negro
  },
  logoutButton: {
    padding: 8,
  },
  section: {
    marginBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#555',
  },
  postCount: {
    fontSize: 14,
    color: '#007AFF',
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '500',
  },
  welcomeText: {
    fontSize: 18,
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
  infoText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  welcomeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
  },
  petPreview: {
    width: 110,
    height: 110,
    justifyContent: 'center',
    alignItems: 'center',
  },
  petScaleWrap: {
    // scale down the internal PetVisual which uses a large default size
    transform: [{ scale: 0.35 }],
  },
  welcomeTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  welcomeTextSmall: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    marginBottom: 6,
  },
  infoTextSmall: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
});