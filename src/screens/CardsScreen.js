import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import Card from '../components/Card';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { PieChart } from 'react-native-chart-kit';

export default function CardsScreen({ navigation }) {
  const { cards, addCard, editCard, deleteCard, getCardBalance, formatMoney, BANKS, CARD_LIMITS } = useApp();
  const { role, isPremium } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [cardName, setCardName] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [bankSelectorOpen, setBankSelectorOpen] = useState(false);

  const maxCards = CARD_LIMITS[role] || CARD_LIMITS.free;
  const canAddMore = cards.length < maxCards;

  // Build card list with Digital Acc as first + user cards
  const digitalAccBalance = getCardBalance('digital');
  const digitalAcc = { id: 'digital', name: 'Digital Acc', bank: 'Digital', isDefault: true };
  
  const cardBalances = [
    { ...digitalAcc, balance: digitalAccBalance },
    ...cards.map(c => ({ ...c, balance: getCardBalance(c.id) })),
  ];

  const totalCardBalance = cardBalances.reduce((sum, c) => sum + c.balance, 0);

  const chartData = cardBalances.map((c, index) => ({
    name: c.name,
    balance: Math.abs(c.balance),
    color: BANKS[c.bank]?.color || Colors.chartColors[index % Colors.chartColors.length],
    legendFontColor: Colors.text,
    legendFontSize: 12,
  })).filter(d => d.balance > 0);

  const handleSave = async () => {
    if (!cardName.trim()) {
      Alert.alert('Error', 'Please enter card name');
      return;
    }
    // For Digital card, keep the Digital bank
    const bank = editingCard?.id === 'digital' ? 'Digital' : selectedBank;
    if (!bank) {
      Alert.alert('Error', 'Please select a bank');
      return;
    }
    const cardData = { name: cardName.trim(), bank };
    
    if (editingCard) {
      if (editingCard.id === 'digital') {
        // Convert Digital card to a real card (add new, since digital is virtual)
        await addCard(cardData);
      } else {
        await editCard(editingCard.id, cardData);
      }
    } else {
      await addCard(cardData);
    }
    closeModal();
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Card', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteCard(id) },
    ]);
  };

  const openAdd = () => {
    if (!canAddMore) {
      Alert.alert(
        'Card Limit Reached',
        `Free users can add up to ${CARD_LIMITS.free} cards. Upgrade to Plus (${CARD_LIMITS.plus} cards) or Pro (${CARD_LIMITS.pro} cards) for more!`,
        [
          { text: 'OK' },
          isPremium ? null : { text: 'Upgrade', onPress: () => navigation.navigate('Subscription') },
        ].filter(Boolean)
      );
      return;
    }
    setEditingCard(null);
    setCardName('');
    setSelectedBank('');
    setModalOpen(true);
  };

  const openEdit = (card) => {
    setEditingCard(card);
    setCardName(card.name);
    setSelectedBank(card.bank);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingCard(null);
    setCardName('');
    setSelectedBank('');
    setBankSelectorOpen(false);
  };

  const getBankInitials = (bankCode) => {
    return bankCode?.slice(0, 2).toUpperCase() || 'BK';
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: Spacing.md }}>
        <View style={styles.header}>
          <Text style={styles.title}>My Cards</Text>
          <Text style={styles.subtitle}>{cardBalances.length} / {maxCards} cards (Digital + {cards.length} custom)</Text>
        </View>

        {cards.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="card-outline" size={48} color={Colors.textLight} />
            <Text style={styles.emptyText}>No cards yet</Text>
            <Text style={styles.emptySubtext}>Add your first bank card to track spending</Text>
          </Card>
        ) : (
          <>
            {/* Card Distribution Chart */}
            {chartData.length > 0 && (
              <Card style={styles.chartCard}>
                <Text style={styles.chartTitle}>Card Balance Distribution</Text>
                <PieChart
                  data={chartData}
                  width={300}
                  height={180}
                  chartConfig={{
                    backgroundColor: Colors.surface,
                    backgroundGradientFrom: Colors.surface,
                    backgroundGradientTo: Colors.surface,
                    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  }}
                  accessor="balance"
                  backgroundColor="transparent"
                  paddingLeft="15"
                  absolute={false}
                  hasLegend={true}
                />
                <Text style={styles.totalBalance}>Total: {formatMoney(totalCardBalance)}</Text>
              </Card>
            )}

            {/* Cards List */}
            <Text style={styles.sectionTitle}>Your Cards</Text>
            {cardBalances.map((card) => {
              const bank = BANKS[card.bank];
              const isPositive = card.balance >= 0;
              return (
                <TouchableOpacity key={card.id} style={styles.cardItem} onPress={() => openEdit(card)}>
                  <View style={[styles.cardIcon, { backgroundColor: bank?.color || Colors.primary }]}>
                    <Text style={styles.cardIconText}>{getBankInitials(card.bank)}</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardName}>{card.name}</Text>
                    <Text style={styles.cardBank}>{bank?.name || card.bank}</Text>
                  </View>
                  <View style={styles.cardBalance}>
                    <Text style={[styles.cardBalanceText, isPositive ? styles.positive : styles.negative]}>
                      {formatMoney(Math.abs(card.balance))}
                    </Text>
                    <Text style={styles.cardBalanceLabel}>{isPositive ? 'Available' : 'Owing'}</Text>
                  </View>
                  {!card.isDefault && (
                    <TouchableOpacity onPress={() => handleDelete(card.id)} style={styles.deleteBtn}>
                      <Ionicons name="trash-outline" size={20} color={Colors.danger} />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              );
            })}
          </>
        )}

        {!canAddMore && (
          <Card style={styles.limitCard}>
            <Ionicons name="information-circle" size={24} color={Colors.warning} />
            <Text style={styles.limitText}>
              You've reached your {maxCards} card limit. Upgrade to add more cards!
            </Text>
          </Card>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={openAdd}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Add/Edit Card Modal */}
      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{editingCard ? 'Edit Card' : 'Add New Card'}</Text>
            
            <Text style={styles.inputLabel}>Card Name</Text>
            <TextInput
              style={styles.input}
              value={cardName}
              onChangeText={setCardName}
              placeholder="e.g., My BDO Savings"
            />

            {/* Hide bank selector for Digital card */}
            {editingCard?.id !== 'digital' && (
              <>
                <Text style={styles.inputLabel}>Select Bank</Text>
                <TouchableOpacity style={styles.bankSelector} onPress={() => setBankSelectorOpen(!bankSelectorOpen)}>
                  {selectedBank ? (
                    <View style={styles.selectedBank}>
                      <View style={[styles.bankIcon, { backgroundColor: BANKS[selectedBank]?.color || Colors.primary }]}>
                        <Text style={styles.bankIconText}>{getBankInitials(selectedBank)}</Text>
                      </View>
                      <Text style={styles.selectedBankText}>{BANKS[selectedBank]?.name || selectedBank}</Text>
                    </View>
                  ) : (
                    <Text style={styles.placeholder}>Select a bank...</Text>
                  )}
                  <Ionicons name={bankSelectorOpen ? "chevron-up" : "chevron-down"} size={20} color={Colors.textSecondary} />
                </TouchableOpacity>

                {/* Inline Bank Selector */}
                {bankSelectorOpen && (
                  <View style={styles.inlineBankList}>
                    <ScrollView style={{ maxHeight: 200 }}>
                      {Object.entries(BANKS).map(([code, info]) => (
                        <TouchableOpacity
                          key={code}
                          style={[styles.bankOption, selectedBank === code && styles.bankOptionSelected]}
                          onPress={() => { setSelectedBank(code); setBankSelectorOpen(false); }}
                        >
                          <View style={[styles.bankIcon, { backgroundColor: info.color }]}>
                            <Text style={styles.bankIconText}>{getBankInitials(code)}</Text>
                          </View>
                          <View style={styles.bankInfo}>
                            <Text style={styles.bankName}>{info.name}</Text>
                            <Text style={styles.bankCountry}>{info.country}</Text>
                          </View>
                          {selectedBank === code && <Ionicons name="checkmark" size={22} color={Colors.primary} />}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </>
            )}

            <View style={styles.modalButtons}>
              <Button title="Cancel" onPress={closeModal} variant="secondary" style={styles.modalBtn} />
              <Button title="Save" onPress={handleSave} style={styles.modalBtn} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  title: { ...Typography.h2 },
  subtitle: { ...Typography.caption, color: Colors.textSecondary },
  emptyCard: { alignItems: 'center', padding: Spacing.xl, marginTop: Spacing.lg },
  emptyText: { ...Typography.body, color: Colors.textSecondary, marginTop: Spacing.md },
  emptySubtext: { ...Typography.caption, color: Colors.textLight, marginTop: Spacing.xs },
  chartCard: { marginBottom: Spacing.md, alignItems: 'center' },
  chartTitle: { ...Typography.h3, marginBottom: Spacing.sm },
  totalBalance: { ...Typography.h2, color: Colors.primary, marginTop: Spacing.sm },
  sectionTitle: { ...Typography.h3, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconText: { color: '#fff', ...Typography.body, fontWeight: '700' },
  cardInfo: { flex: 1, marginLeft: Spacing.md },
  cardName: { ...Typography.body, fontWeight: '600' },
  cardBank: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  cardBalance: { alignItems: 'flex-end', marginRight: Spacing.md },
  cardBalanceText: { ...Typography.body, fontWeight: '700' },
  cardBalanceLabel: { ...Typography.small, color: Colors.textLight, marginTop: 2 },
  positive: { color: Colors.success },
  negative: { color: Colors.danger },
  deleteBtn: { padding: Spacing.xs },
  limitCard: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md, backgroundColor: Colors.warning + '15' },
  limitText: { ...Typography.caption, color: Colors.warning, marginLeft: Spacing.sm, flex: 1 },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: Spacing.lg },
  modal: { backgroundColor: Colors.surface, borderRadius: 24, padding: Spacing.lg },
  modalTitle: { ...Typography.h2, marginBottom: Spacing.md },
  inputLabel: { ...Typography.caption, color: Colors.textSecondary, marginBottom: Spacing.xs, marginTop: Spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: Spacing.md,
    ...Typography.body,
    backgroundColor: Colors.background,
  },
  bankSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: Spacing.md,
    backgroundColor: Colors.background,
  },
  selectedBank: { flexDirection: 'row', alignItems: 'center' },
  bankIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankIconText: { color: '#fff', ...Typography.caption, fontWeight: '700' },
  selectedBankText: { ...Typography.body, marginLeft: Spacing.sm },
  placeholder: { ...Typography.body, color: Colors.textLight },
  modalButtons: { flexDirection: 'row', marginTop: Spacing.lg },
  modalBtn: { flex: 1, marginHorizontal: Spacing.xs },
  bankList: { maxHeight: 400, marginVertical: Spacing.md },
  inlineBankList: { marginTop: Spacing.sm, borderWidth: 1, borderColor: Colors.border, borderRadius: 12, backgroundColor: Colors.background },
  bankOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bankOptionSelected: { backgroundColor: Colors.primaryLight, borderColor: Colors.primary },
  bankInfo: { flex: 1, marginLeft: Spacing.md },
  bankName: { ...Typography.body, fontWeight: '600' },
  bankCountry: { ...Typography.caption, color: Colors.textSecondary },
});
