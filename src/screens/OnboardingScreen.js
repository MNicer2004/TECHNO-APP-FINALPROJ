import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';

const { width } = Dimensions.get('window');

const slides = [
  { title: 'Track Every Dollar', body: 'Know exactly where your money goes with simple expense tracking.' },
  { title: 'Set Smart Budgets', body: 'Create budgets by category and stay on top of your spending.' },
  { title: 'Reach Your Goals', body: 'Build savings goals and watch your progress in real time.' },
];

export default function OnboardingScreen({ navigation }) {
  const [index, setIndex] = useState(0);

  const next = () => {
    if (index < slides.length - 1) setIndex(index + 1);
    else navigation.replace('Auth');
  };

  const skip = () => navigation.replace('Auth');

  return (
    <View style={styles.container}>
      <View style={styles.slide}>
        <Text style={styles.title}>{slides[index].title}</Text>
        <Text style={styles.body}>{slides[index].body}</Text>
      </View>
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>
      <TouchableOpacity style={styles.button} onPress={next}>
        <Text style={styles.buttonText}>{index < slides.length - 1 ? 'Next' : 'Get Started'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.skip} onPress={skip}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  slide: { alignItems: 'center', width: width * 0.8 },
  title: { ...Typography.h2, textAlign: 'center', marginBottom: Spacing.md },
  body: { ...Typography.body, textAlign: 'center', color: Colors.textSecondary, lineHeight: 24 },
  dots: { flexDirection: 'row', marginVertical: Spacing.lg },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.border, marginHorizontal: 4 },
  dotActive: { backgroundColor: Colors.primary, width: 20 },
  button: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl, borderRadius: 12, width: '100%', alignItems: 'center' },
  buttonText: { color: '#fff', ...Typography.body, fontWeight: '700' },
  skip: { marginTop: Spacing.md },
  skipText: { color: Colors.textSecondary, ...Typography.body },
});
