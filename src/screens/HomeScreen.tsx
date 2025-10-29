import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../shared/components';
import { PostCreator } from '../features/camera';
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
          <Text style={styles.infoText}>
            Usa la navegación inferior para explorar las diferentes secciones de la app.
          </Text>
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
});