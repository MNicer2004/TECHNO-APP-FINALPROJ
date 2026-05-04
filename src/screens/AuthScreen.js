import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

export default function AuthScreen({ navigation }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();

  const submit = async () => {
    setError('');
    setLoading(true);
    let res;
    if (isLogin) {
      res = await login(email, password);
    } else {
      if (!name.trim()) { setError('Name is required'); setLoading(false); return; }
      res = await signup(name, email, password);
    }
    setLoading(false);
    if (!res.success) setError(res.error);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>
      <Text style={styles.subtitle}>{isLogin ? 'Login to manage your money' : 'Start your savings journey'}</Text>
      {!isLogin && <Input label="Name" value={name} onChangeText={setName} placeholder="Your name" />}
      <Input label="Email" value={email} onChangeText={setEmail} placeholder="email@example.com" keyboardType="email-address" />
      <Input label="Password" value={password} onChangeText={setPassword} placeholder="Min 8 characters" secureTextEntry />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Button title={isLogin ? 'Login' : 'Sign Up'} onPress={submit} disabled={loading} />
      <TouchableOpacity onPress={() => { setIsLogin(!isLogin); setError(''); }} style={styles.toggle}>
        <Text style={styles.toggleText}>{isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Login'}</Text>
      </TouchableOpacity>
      <View style={styles.hintBox}>
        <Text style={styles.hintTitle}>Demo Accounts</Text>
        <Text style={styles.hint}>Free: free@demoapp.com / Free1234!</Text>
        <Text style={styles.hint}>Premium: premium@demoapp.com / Premium1234!</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: Colors.background, justifyContent: 'center', padding: Spacing.lg },
  title: { ...Typography.h1, marginBottom: Spacing.sm },
  subtitle: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.lg },
  error: { color: Colors.danger, marginBottom: Spacing.md, ...Typography.body },
  toggle: { marginTop: Spacing.md, alignSelf: 'center' },
  toggleText: { color: Colors.primary, ...Typography.body, fontWeight: '600' },
  hintBox: { marginTop: Spacing.xl, padding: Spacing.md, backgroundColor: Colors.surface, borderRadius: 12, borderWidth: 1, borderColor: Colors.border },
  hintTitle: { ...Typography.h3, marginBottom: Spacing.sm },
  hint: { ...Typography.caption, marginVertical: 2 },
});
