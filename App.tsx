import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Button } from './src/components/Button';
import { Pet } from './src/pet/components/Pet';
import { PostCreator } from './src/components/Camera';
import { useState } from 'react';

function App() {
  const [showPostCreator, setShowPostCreator] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);

  const handlePostCreated = (post: any) => {
    setPosts(prev => [post, ...prev]);
    console.log('Nueva publicación creada:', post);
  };

  return (
    <GestureHandlerRootView style={styles.flex}>
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Mi Mascota Virtual 🐾</Text>
          
          {/* Componente de la Mascota */}
          <View style={styles.petSection}>
            <Pet />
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

          <Text style={styles.subtitle}>Button Component Demo</Text>
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Primary Button</Text>
            <Button 
              title="Primary Button" 
              onPress={() => {}} 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Secondary Button</Text>
            <Button 
              title="Secondary Button" 
              variant="secondary"
              onPress={() => {}} 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Disabled Button</Text>
            <Button 
              title="Disabled Button" 
              disabled={true}
              onPress={() => {}} 
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Long Text Button</Text>
            <Button 
              title="This is a very long button text" 
              onPress={() => {}} 
            />
          </View>
        </View>
        <StatusBar style="auto" />
      </ScrollView>

      {/* Modal para crear publicaciones */}
      <PostCreator
        visible={showPostCreator}
        onClose={() => setShowPostCreator(false)}
        onPostCreated={handlePostCreated}
      />
    </GestureHandlerRootView>
  );
}

export default App;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  subtitle: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 30,
    color: '#333',
  },
  petSection: {
    minHeight: 500,
    backgroundColor: '#F0F8FF',
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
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
});
