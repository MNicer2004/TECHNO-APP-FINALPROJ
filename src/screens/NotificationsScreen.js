import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import Card from '../components/Card';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

export default function NotificationsScreen() {
  const { notifications, markRead, clearNotifications } = useApp();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        {notifications.length > 0 && (
          <TouchableOpacity onPress={() => {
            Alert.alert('Clear All', 'Remove all notifications?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Clear', style: 'destructive', onPress: clearNotifications },
            ]);
          }}>
            <Text style={styles.clear}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>
      <ScrollView contentContainerStyle={{ padding: Spacing.md, paddingTop: 0 }}>
        {notifications.length === 0 && <Text style={styles.empty}>No notifications yet.</Text>}
        {notifications.map(n => (
          <Card key={n.id} style={n.read ? styles.readCard : styles.unreadCard}>
            <View style={styles.row}>
              <View style={styles.left}>
                <Text style={styles.noteTitle}>{n.title}</Text>
                <Text style={styles.noteBody}>{n.message}</Text>
                <Text style={styles.noteDate}>{new Date(n.createdAt).toLocaleString()}</Text>
              </View>
              {!n.read && (
                <TouchableOpacity onPress={() => markRead(n.id)} style={styles.readBtn}>
                  <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                </TouchableOpacity>
              )}
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md },
  title: { ...Typography.h2 },
  clear: { color: Colors.danger, ...Typography.body, fontWeight: '600' },
  empty: { textAlign: 'center', color: Colors.textLight, marginTop: Spacing.xl, ...Typography.body },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  left: { flex: 1 },
  noteTitle: { ...Typography.body, fontWeight: '700', marginBottom: 4 },
  noteBody: { ...Typography.caption, color: Colors.textSecondary },
  noteDate: { ...Typography.small, color: Colors.textLight, marginTop: 4 },
  readBtn: { marginLeft: Spacing.sm },
  readCard: { opacity: 0.7 },
  unreadCard: { borderLeftWidth: 4, borderLeftColor: Colors.primary },
});
