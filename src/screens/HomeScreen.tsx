  import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../shared/components';
import { PostCreator } from '../features/camera';
import { auth } from '../../FirebaseConfig';
import { getAuth } from 'firebase/auth';
import { ExperienceDoc, fetchExperiences } from '../services/experiences';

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

const mapExperienceToPost = (experience: ExperienceDoc): Post => ({
  id: experience.id,
  title: experience.title,
  description: experience.description,
  imageUri: '', // Placeholder as ExperienceDoc does not have imageUri
  timestamp: new Date(experience.date),
});

export const HomeScreen: React.FC<HomeScreenProps> = ({ onLogout }) => {
  const [showPostCreator, setShowPostCreator] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  
  getAuth().onAuthStateChanged((user) => {
    if (!user) { onLogout?.() }
  });
  
  const fetchAndSetPosts = async () => {
    try {
      const experiences = await fetchExperiences();
      const mapped = experiences
        .map(mapExperienceToPost)
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      setPosts(mapped);
    } catch (error) {
      console.error('Failed to load experiences:', error);
    }
  };
  
  fetchAndSetPosts();

  const handlePostCreated = (post: Post) => {
    console.log('Nueva publicación creada:', post);
    fetchAndSetPosts();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>BichoGou 🐾</Text>
          </View>
          {onLogout && (
            <TouchableOpacity onPress={() => auth.signOut()} style={styles.logoutButton}>
              <Ionicons name="log-out-outline" size={24} color="#666" />
            </TouchableOpacity>
          )}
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


        {/* Lista de publicaciones recientes */}
        {posts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📝 Tus Publicaciones</Text>
            {posts.slice(0, 3).map((post) => (
              <View key={post.id} style={styles.postItem}>
                <Text style={styles.postTitle}>{post.title}</Text>
                <Text style={styles.postDescription}>
                  {post.description.substring(0, 100)}
                  {post.description.length > 100 ? '...' : ''}
                </Text>
                <Text style={styles.postDate}>
                  {post.timestamp.toLocaleDateString()}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Modal para crear publicaciones */}
      <PostCreator
        visible={showPostCreator}
        onClose={() => setShowPostCreator(false)}
        onPostCreated={handlePostCreated}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  logoutButton: {
    padding: 8,
  },
  section: {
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
  postItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e1e5e9',
  },
  postTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  postDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  postDate: {
    fontSize: 12,
    color: '#999',
  },
});