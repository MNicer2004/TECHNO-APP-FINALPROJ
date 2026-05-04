import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

export default function TransactionsScreen({ route }) {
  const { transactions, addTransaction, editTransaction, deleteTransaction, categories, formatMoney, cards, BANKS } = useApp();
  const [modalOpen, setModalOpen] = useState(!!route?.params?.add);
  const [editingId, setEditingId] = useState(null);
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [cardId, setCardId] = useState('');

  const openAdd = () => {
    setEditingId(null); setType('expense'); setAmount(''); setCategory('Food'); setDescription(''); setDate(new Date().toISOString().slice(0, 10)); setCardId(cards[0]?.id || ''); setModalOpen(true);
  };
  const openEdit = (t) => {
    setEditingId(t.id); setType(t.type); setAmount(String(t.amount)); setCategory(t.category); setDescription(t.description || ''); setDate(t.date); setCardId(t.cardId || cards[0]?.id || ''); setModalOpen(true);
  };
  const save = () => {
    const num = parseFloat(amount);
    if (!num || num <= 0) { Alert.alert('Error', 'Amount must be greater than 0'); return; }
    if (!category) { Alert.alert('Error', 'Category is required'); return; }
    if (!date) { Alert.alert('Error', 'Date is required'); return; }
    const payload = { type, amount: num, category, description, date, cardId };
    if (editingId) editTransaction(editingId, payload); else addTransaction(payload);
    setModalOpen(false);
  };
  const remove = (id) => {
    Alert.alert('Delete Transaction', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTransaction(id) },
    ]);
  };
  const filtered = transactions.filter(t => {
    const matchSearch = !search || (t.description || '').toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === 'All' || t.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.searchWrap}>
          <TextInput style={styles.searchInput} value={search} onChangeText={setSearch} placeholder="Search..." placeholderTextColor={Colors.textLight} />
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={{ paddingHorizontal: Spacing.md }}>
        {['All', ...categories].map(c => (
          <TouchableOpacity key={c} onPress={() => setFilterCat(c)} style={[styles.filterChip, filterCat === c && styles.filterChipActive]}>
            <Text style={[styles.filterText, filterCat === c && styles.filterTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <ScrollView style={styles.list} contentContainerStyle={{ padding: Spacing.md, paddingTop: 0 }}>
        {filtered.length === 0 && <Text style={styles.empty}>No transactions found.</Text>}
        {filtered.map(t => (
          <Card key={t.id}>
            <View style={styles.txRow}>
              <View style={styles.txLeft}>
                <Text style={styles.txCat}>{t.category}</Text>
                <Text style={styles.txDesc}>{t.description || '-'}</Text>
                <Text style={styles.txDate}>{t.date}</Text>
              </View>
              <Text style={[styles.txAmount, t.type === 'income' ? styles.incomeText : styles.expenseText]}>
                {t.type === 'income' ? '+' : '-'}{formatMoney(t.amount)}
              </Text>
            </View>
            <View style={styles.txActions}>
              <TouchableOpacity onPress={() => openEdit(t)} style={styles.actionBtn}>
                <Ionicons name="pencil" size={18} color={Colors.primary} />
                <Text style={styles.actionText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => remove(t.id)} style={styles.actionBtn}>
                <Ionicons name="trash" size={18} color={Colors.danger} />
                <Text style={[styles.actionText, { color: Colors.danger }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </Card>
        ))}
      </ScrollView>
      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Transaction' : 'Add Transaction'}</Text>
            <View style={styles.typeRow}>
              <TouchableOpacity onPress={() => setType('income')} style={[styles.typeChip, type === 'income' && styles.typeActive]}>
                <Text style={type === 'income' ? styles.typeTextActive : styles.typeText}>Income</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setType('expense')} style={[styles.typeChip, type === 'expense' && styles.typeActive]}>
                <Text style={type === 'expense' ? styles.typeTextActive : styles.typeText}>Expense</Text>
              </TouchableOpacity>
            </View>
            <Input label="Amount" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow} contentContainerStyle={{ paddingVertical: Spacing.sm }}>
              {categories.map(c => (
                <TouchableOpacity key={c} onPress={() => setCategory(c)} style={[styles.catChip, category === c && styles.catChipActive]}>
                  <Text style={[styles.catText, category === c && styles.catTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {/* Card Selector */}
            {cards.length > 0 && (
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Select Card</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {cards.map(c => {
                    const bank = BANKS[c.bank];
                    return (
                      <TouchableOpacity
                        key={c.id}
                        onPress={() => setCardId(c.id)}
                        style={[styles.cardChip, cardId === c.id && styles.cardChipActive]}
                      >
                        <View style={[styles.cardBankDot, { backgroundColor: bank?.color || Colors.primary }]} />
                        <Text style={[styles.cardChipText, cardId === c.id && styles.cardChipTextActive]}>{c.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}
            <Input label="Description" value={description} onChangeText={setDescription} placeholder="Optional" />
            <Input label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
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

import { TextInput } from 'react-native';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  searchWrap: { flex: 1, backgroundColor: Colors.surface, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: Spacing.md },
  searchInput: { height: 48, color: Colors.text, fontSize: 16 },
  addBtn: { backgroundColor: Colors.primary, width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginLeft: Spacing.sm },
  filterRow: { maxHeight: 50, marginVertical: Spacing.sm },
  filterChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: 20, backgroundColor: Colors.surface, marginRight: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { color: Colors.textSecondary, ...Typography.caption },
  filterTextActive: { color: '#fff', fontWeight: '700' },
  list: { flex: 1 },
  empty: { textAlign: 'center', color: Colors.textLight, marginTop: Spacing.xl, ...Typography.body },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  txLeft: { flex: 1 },
  txCat: { ...Typography.body, fontWeight: '600' },
  txDesc: { ...Typography.caption, color: Colors.textSecondary },
  txDate: { ...Typography.small, color: Colors.textLight, marginTop: 2 },
  txAmount: { ...Typography.body, fontWeight: '700' },
  incomeText: { color: Colors.success },
  cardRow: { marginVertical: Spacing.sm },
  cardLabel: { ...Typography.caption, color: Colors.textSecondary, marginBottom: Spacing.xs },
  cardChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: 20, backgroundColor: Colors.surface, marginRight: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  cardChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  cardBankDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  cardChipText: { ...Typography.caption, color: Colors.text },
  cardChipTextActive: { color: '#fff', fontWeight: '700' },
  expenseText: { color: Colors.danger },
  txActions: { flexDirection: 'row', marginTop: Spacing.sm },
  actionBtn: { flexDirection: 'row', alignItems: 'center', marginRight: Spacing.lg },
  actionText: { marginLeft: 4, color: Colors.primary, ...Typography.caption },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, paddingBottom: Spacing.xl },
  modalTitle: { ...Typography.h2, marginBottom: Spacing.md },
  typeRow: { flexDirection: 'row', marginBottom: Spacing.md },
  typeChip: { flex: 1, padding: Spacing.md, alignItems: 'center', borderRadius: 12, backgroundColor: Colors.background, marginHorizontal: Spacing.xs },
  typeActive: { backgroundColor: Colors.primary },
  typeText: { color: Colors.text, ...Typography.body },
  typeTextActive: { color: '#fff', fontWeight: '700' },
  catRow: { maxHeight: 60, marginBottom: Spacing.sm },
  catChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: 20, backgroundColor: Colors.background, marginRight: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  catChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catText: { color: Colors.textSecondary, ...Typography.caption },
  catTextActive: { color: '#fff', fontWeight: '700' },
  modalActions: { flexDirection: 'row', marginTop: Spacing.lg },
});
