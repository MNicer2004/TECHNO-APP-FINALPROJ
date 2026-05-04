import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

export default function SplashScreen({ navigation, route }) {
  const { user } = useAuth();
  useEffect(() => {
    const t = setTimeout(() => {
      const onComplete = route.params?.onComplete;
      if (onComplete) onComplete();
      else if (user) navigation.replace('Main');
      else navigation.replace('Onboarding');
    }, 1500);
    return () => clearTimeout(t);
  }, [user]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>MoneySaving</Text>
      <Text style={styles.tagline}>Smart budgeting made simple</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  logo: { ...Typography.h1, color: Colors.primary, fontSize: 40 },
  tagline: { ...Typography.body, color: Colors.textSecondary, marginTop: Spacing.sm },
});
