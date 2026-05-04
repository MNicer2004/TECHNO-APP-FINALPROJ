import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const BUDGET_LIMITS = { free: 5, plus: 10, pro: 20 };

export default function BudgetsScreen() {
  const { isPremium, role } = useAuth();
  const { budgets, addBudget, editBudget, deleteBudget, formatMoney } = useApp();
  const maxBudgets = BUDGET_LIMITS[role] || BUDGET_LIMITS.free;
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('');
  const [category, setCategory] = useState('Food');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  const cats = ['Food', 'Transport', 'Bills', 'Shopping', 'Entertainment', 'Health', 'Education', 'Other'];

  const openAdd = () => { setEditingId(null); setName(''); setLimit(''); setCategory('Food'); setMonth(new Date().toISOString().slice(0, 7)); setModalOpen(true); };
  const openEdit = (b) => { setEditingId(b.id); setName(b.name); setLimit(String(b.limit)); setCategory(b.category); setMonth(b.month || new Date().toISOString().slice(0, 7)); setModalOpen(true); };
  const save = () => {
    const num = parseFloat(limit);
    if (!num || num <= 0) { Alert.alert('Error', 'Budget limit must be greater than 0'); return; }
    if (!name.trim()) { Alert.alert('Error', 'Budget name is required'); return; }
    const payload = { name, limit: num, category, month };
    if (editingId) editBudget(editingId, payload); else addBudget(payload);
    setModalOpen(false);
  };
  const remove = (id) => {
    Alert.alert('Delete Budget', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteBudget(id) },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Budgets</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
      {budgets.length >= maxBudgets && (
        <View style={styles.lockBanner}><Text style={styles.lockText}>You can have up to {maxBudgets} budgets. Upgrade for more!</Text></View>
      )}
      <ScrollView contentContainerStyle={{ padding: Spacing.md, paddingTop: 0 }}>
        {budgets.length === 0 && <Text style={styles.empty}>No budgets yet.</Text>}
        {budgets.map(b => {
          const pct = Math.min(100, Math.round((b.spent / b.limit) * 100));
          const color = pct >= 100 ? Colors.danger : pct >= 80 ? Colors.warning : Colors.primary;
          return (
            <Card key={b.id}>
              <View style={styles.budgetRow}>
                <View>
                  <Text style={styles.budgetName}>{b.name}</Text>
                  <Text style={styles.budgetMeta}>{b.category} | {b.month || '-'}</Text>
                </View>
                <Text style={[styles.budgetPct, { color }]}>{pct}%</Text>
              </View>
              <View style={styles.barBg}><View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} /></View>
              <Text style={styles.budgetFoot}>{formatMoney(b.spent)} / {formatMoney(b.limit)}</Text>
              {pct >= 100 && <Text style={styles.warn}>You have exceeded this budget!</Text>}
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => openEdit(b)} style={styles.actionBtn}><Ionicons name="pencil" size={18} color={Colors.primary} /><Text style={styles.actionText}>Edit</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => remove(b.id)} style={styles.actionBtn}><Ionicons name="trash" size={18} color={Colors.danger} /><Text style={[styles.actionText, { color: Colors.danger }]}>Delete</Text></TouchableOpacity>
              </View>
            </Card>
          );
        })}
      </ScrollView>
      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Budget' : 'Create Budget'}</Text>
            <Input label="Budget Name" value={name} onChangeText={setName} placeholder="e.g. Food Budget" />
            <Input label="Limit" value={limit} onChangeText={setLimit} placeholder="0.00" keyboardType="decimal-pad" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow} contentContainerStyle={{ paddingVertical: Spacing.sm }}>
              {cats.map(c => (
                <TouchableOpacity key={c} onPress={() => setCategory(c)} style={[styles.catChip, category === c && styles.catChipActive]}>
                  <Text style={[styles.catText, category === c && styles.catTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Input label="Month" value={month} onChangeText={setMonth} placeholder="YYYY-MM" />
            <View style={styles.modalActions}>
              <Button title="Cancel" variant="secondary" onPress={() => setModalOpen(false)} style={{ flex: 1, marginRight: Spacing.sm }} />
              <Button title="Save" onPress={save} style={{ flex: 1, marginLeft: Spacing.sm }} />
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
  empty: { textAlign: 'center', color: Colors.textLight, marginTop: Spacing.xl, ...Typography.body },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  budgetName: { ...Typography.body, fontWeight: '600' },
  budgetMeta: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  budgetPct: { ...Typography.h3, fontWeight: '700' },
  barBg: { height: 8, backgroundColor: Colors.border, borderRadius: 4, overflow: 'hidden', marginBottom: Spacing.sm },
  barFill: { height: 8, borderRadius: 4 },
  budgetFoot: { ...Typography.caption, color: Colors.textSecondary },
  warn: { ...Typography.caption, color: Colors.danger, marginTop: Spacing.xs, fontWeight: '600' },
  actions: { flexDirection: 'row', marginTop: Spacing.sm },
  actionBtn: { flexDirection: 'row', alignItems: 'center', marginRight: Spacing.lg },
  actionText: { marginLeft: 4, color: Colors.primary, ...Typography.caption },
  lockBanner: { backgroundColor: Colors.warning + '20', padding: Spacing.md, margin: Spacing.md, borderRadius: 8, borderLeftWidth: 4, borderLeftColor: Colors.warning },
  lockText: { color: Colors.warning, ...Typography.caption },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, paddingBottom: Spacing.xl },
  modalTitle: { ...Typography.h2, marginBottom: Spacing.md },
  catRow: { maxHeight: 60, marginBottom: Spacing.sm },
  catChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: 20, backgroundColor: Colors.background, marginRight: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  catChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catText: { color: Colors.textSecondary, ...Typography.caption },
  catTextActive: { color: '#fff', fontWeight: '700' },
  modalActions: { flexDirection: 'row', marginTop: Spacing.lg },
});
