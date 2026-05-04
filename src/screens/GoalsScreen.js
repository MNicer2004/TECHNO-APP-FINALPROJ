import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, TextInput } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

const GOAL_LIMITS = { free: 5, plus: 10, pro: 20 };

export default function GoalsScreen() {
  const { isPremium, role } = useAuth();
  const { goals, addGoal, editGoal, deleteGoal, addGoalProgress, formatMoney } = useApp();
  const maxGoals = GOAL_LIMITS[role] || GOAL_LIMITS.free;
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [progressModal, setProgressModal] = useState(false);
  const [progressId, setProgressId] = useState(null);
  const [progressAmt, setProgressAmt] = useState('');

  const openAdd = () => { setEditingId(null); setName(''); setTargetAmount(''); setDeadline(new Date(Date.now()+86400000*180).toISOString().slice(0,10)); setModalOpen(true); };
  const openEdit = (g) => { setEditingId(g.id); setName(g.name); setTargetAmount(String(g.targetAmount)); setDeadline(g.deadline.slice(0,10)); setModalOpen(true); };
  const save = () => {
    const num = parseFloat(targetAmount);
    if (!num || num <= 0) { Alert.alert('Error', 'Target amount must be greater than 0'); return; }
    if (!name.trim()) { Alert.alert('Error', 'Goal name is required'); return; }
    const d = new Date(deadline); if (isNaN(d.getTime()) || d <= new Date()) { Alert.alert('Error', 'Deadline must be a future date'); return; }
    const payload = { name, targetAmount: num, deadline: d.toISOString() };
    if (editingId) editGoal(editingId, payload); else addGoal(payload);
    setModalOpen(false);
  };
  const remove = (id) => { Alert.alert('Delete Goal', 'Are you sure?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => deleteGoal(id) }]); };
  const openProgress = (id) => { setProgressId(id); setProgressAmt(''); setProgressModal(true); };
  const saveProgress = () => { const num = parseFloat(progressAmt); if (!num || num <= 0) { Alert.alert('Error', 'Amount must be greater than 0'); return; } addGoalProgress(progressId, num); setProgressModal(false); };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Savings Goals</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd}><Ionicons name="add" size={28} color="#fff" /></TouchableOpacity>
      </View>
      {goals.filter(g => g.status === 'active').length >= maxGoals && (
        <View style={styles.lockBanner}><Text style={styles.lockText}>You can have up to {maxGoals} goals. Upgrade for more!</Text></View>
      )}
      <ScrollView contentContainerStyle={{ padding: Spacing.md, paddingTop: 0 }}>
        {goals.length === 0 && <Text style={styles.empty}>No goals yet.</Text>}
        {goals.map(g => {
          const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
          const completed = g.status === 'completed';
          return (
            <Card key={g.id}>
              <View style={styles.goalRow}>
                <View>
                  <Text style={styles.goalName}>{g.name} {completed && <Text style={styles.badge}>Done</Text>}</Text>
                  <Text style={styles.goalMeta}>Deadline: {g.deadline?.slice(0,10)}</Text>
                </View>
                <Text style={styles.goalPct}>{pct}%</Text>
              </View>
              <View style={styles.barBg}><View style={[styles.barFill, { width: `${pct}%`, backgroundColor: completed ? Colors.success : Colors.primary }]} /></View>
              <Text style={styles.goalFoot}>{formatMoney(g.currentAmount)} / {formatMoney(g.targetAmount)}</Text>
              <View style={styles.actions}>
                {!completed && <TouchableOpacity onPress={() => openProgress(g.id)} style={styles.actionBtn}><Ionicons name="add-circle" size={18} color={Colors.primary} /><Text style={styles.actionText}>Add Progress</Text></TouchableOpacity>}
                <TouchableOpacity onPress={() => openEdit(g)} style={styles.actionBtn}><Ionicons name="pencil" size={18} color={Colors.primary} /><Text style={styles.actionText}>Edit</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => remove(g.id)} style={styles.actionBtn}><Ionicons name="trash" size={18} color={Colors.danger} /><Text style={[styles.actionText, { color: Colors.danger }]}>Delete</Text></TouchableOpacity>
              </View>
            </Card>
          );
        })}
      </ScrollView>
      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Goal' : 'Create Goal'}</Text>
            <Input label="Goal Name" value={name} onChangeText={setName} placeholder="e.g. Emergency Fund" />
            <Input label="Target Amount" value={targetAmount} onChangeText={setTargetAmount} placeholder="0.00" keyboardType="decimal-pad" />
            <Input label="Deadline" value={deadline} onChangeText={setDeadline} placeholder="YYYY-MM-DD" />
            <View style={styles.modalActions}>
              <Button title="Cancel" variant="secondary" onPress={() => setModalOpen(false)} style={{ flex: 1, marginRight: Spacing.sm }} />
              <Button title="Save" onPress={save} style={{ flex: 1, marginLeft: Spacing.sm }} />
            </View>
          </View>
        </View>
      </Modal>
      <Modal visible={progressModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Add Progress</Text>
            <Input label="Amount to add" value={progressAmt} onChangeText={setProgressAmt} placeholder="0.00" keyboardType="decimal-pad" />
            <View style={styles.modalActions}>
              <Button title="Cancel" variant="secondary" onPress={() => setProgressModal(false)} style={{ flex: 1, marginRight: Spacing.sm }} />
              <Button title="Save" onPress={saveProgress} style={{ flex: 1, marginLeft: Spacing.sm }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md },
  title: { ...Typography.h2 },
  addBtn: { backgroundColor: Colors.primary, width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  lockBanner: { backgroundColor: Colors.primaryLight, padding: Spacing.md, marginHorizontal: Spacing.md, borderRadius: 12, marginBottom: Spacing.sm },
  lockText: { color: Colors.primaryDark, ...Typography.caption, fontWeight: '600' },
  empty: { textAlign: 'center', color: Colors.textLight, marginTop: Spacing.xl, ...Typography.body },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  goalName: { ...Typography.body, fontWeight: '600' },
  badge: { color: Colors.success, fontWeight: '700', fontSize: 12 },
  goalMeta: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  goalPct: { ...Typography.h3, fontWeight: '700', color: Colors.primary },
  barBg: { height: 8, backgroundColor: Colors.border, borderRadius: 4, overflow: 'hidden', marginBottom: Spacing.sm },
  barFill: { height: 8, borderRadius: 4 },
  goalFoot: { ...Typography.caption, color: Colors.textSecondary },
  actions: { flexDirection: 'row', marginTop: Spacing.sm },
  actionBtn: { flexDirection: 'row', alignItems: 'center', marginRight: Spacing.lg },
  actionText: { marginLeft: 4, color: Colors.primary, ...Typography.caption },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, paddingBottom: Spacing.xl },
  modalTitle: { ...Typography.h2, marginBottom: Spacing.md },
  modalActions: { flexDirection: 'row', marginTop: Spacing.lg },
});
