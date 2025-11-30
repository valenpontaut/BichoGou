import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { auth, onAuthStateChanged } from '../../lib/firebase';
import { COLORS } from '../../styles/theme';
import GridBackground from '../../shared/components/gridBackgraound';

interface AuthWrapperProps {
  children: React.ReactNode;
  onAuthStateChange: (isAuthenticated: boolean) => void;
}

export const AuthWrapper: React.FC<AuthWrapperProps> = ({ 
  children, 
  onAuthStateChange 
}) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      onAuthStateChange(!!currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <GridBackground>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </GridBackground>
    );
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});