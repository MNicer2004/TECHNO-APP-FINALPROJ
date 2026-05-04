import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DEMO_USERS = [
  { id: '1', name: 'Free User', email: 'free@demoapp.com', password: 'Free1234!', role: 'free' },
  { id: '2', name: 'Premium User', email: 'premium@demoapp.com', password: 'Premium1234!', role: 'premium' },
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('auth_user').then(data => {
      if (data) setUser(JSON.parse(data));
      setLoading(false);
    });
  }, []);

  const login = async (email, password) => {
    const found = DEMO_USERS.find(u => u.email === email && u.password === password);
    if (!found) {
      const users = JSON.parse((await AsyncStorage.getItem('users')) || '[]');
      const custom = users.find(u => u.email === email && u.password === password);
      if (!custom) return { success: false, error: 'Invalid credentials' };
      setUser(custom);
      await AsyncStorage.setItem('auth_user', JSON.stringify(custom));
      return { success: true };
    }
    const userCopy = { ...found };
    delete userCopy.password;
    setUser(userCopy);
    await AsyncStorage.setItem('auth_user', JSON.stringify(userCopy));
    return { success: true };
  };

  const signup = async (name, email, password) => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { success: false, error: 'Invalid email' };
    if (password.length < 8) return { success: false, error: 'Password must be at least 8 characters' };
    const users = JSON.parse((await AsyncStorage.getItem('users')) || '[]');
    if (DEMO_USERS.some(u => u.email === email) || users.some(u => u.email === email)) {
      return { success: false, error: 'Email already exists' };
    }
    const newUser = { id: Date.now().toString(), name, email, password, role: 'free', createdAt: new Date().toISOString() };
    users.push(newUser);
    await AsyncStorage.setItem('users', JSON.stringify(users));
    const userCopy = { ...newUser };
    delete userCopy.password;
    setUser(userCopy);
    await AsyncStorage.setItem('auth_user', JSON.stringify(userCopy));
    return { success: true };
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem('auth_user');
  };

  const deleteAccount = async () => {
    if (!user) return;
    const users = JSON.parse((await AsyncStorage.getItem('users')) || '[]');
    const filtered = users.filter(u => u.id !== user.id);
    await AsyncStorage.setItem('users', JSON.stringify(filtered));
    await AsyncStorage.removeItem('auth_user');
    await AsyncStorage.removeItem('transactions_' + user.id);
    await AsyncStorage.removeItem('budgets_' + user.id);
    await AsyncStorage.removeItem('goals_' + user.id);
    await AsyncStorage.removeItem('notifications_' + user.id);
    setUser(null);
  };

  const isPremium = user?.role === 'premium';
  const role = user?.role || 'free';

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, deleteAccount, isPremium, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
