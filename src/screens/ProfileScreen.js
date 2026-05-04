import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import Card from '../components/Card';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen({ navigation }) {
  const { user, isPremium, logout, deleteAccount } = useAuth();
  const { transactions, currency, changeCurrency, CURRENCIES, formatMoney } = useApp();
  const [upgradeModal, setUpgradeModal] = useState(false);
  const [currencyModal, setCurrencyModal] = useState(false);

  const exportCSV = () => {
    const headers = 'ID,Type,Amount,Category,Description,Date\n';
    const rows = transactions.map(t => `${t.id},${t.type},${t.amount},${t.category},"${(t.description||'').replace(/"/g,'""')}",${t.date}`).join('\n');
    const csv = headers + rows;
    Alert.alert('CSV Export (Demo)', csv.length > 500 ? csv.slice(0,500) + '...\n\n(Copy from console on web)' : csv);
    console.log('CSV Export:', csv);
  };

  const handleDelete = () => {
    Alert.alert('Delete Account', 'This will erase all demo data. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: deleteAccount },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: Spacing.md }}>
      <View style={styles.avatar}>
        <Ionicons name="person-circle" size={80} color={Colors.primary} />
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        {isPremium && (
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumText}>Premium</Text>
          </View>
        )}
      </View>
      <Card>
        <View style={styles.row}><Text style={styles.label}>Account Type</Text><Text style={styles.value}>{isPremium ? 'Premium' : 'Free'}</Text></View>
        <View style={styles.divider} />
        <View style={styles.row}><Text style={styles.label}>Member Since</Text><Text style={styles.value}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</Text></View>
      </Card>
      {!isPremium && (
        <TouchableOpacity style={styles.upgradeCard} onPress={() => navigation.navigate('Subscription')}>
          <Ionicons name="gift" size={28} color={Colors.primary} />
          <View style={styles.upgradeTextWrap}>
            <Text style={styles.upgradeTitle}>Upgrade to Premium</Text>
            <Text style={styles.upgradeBody}>Get advanced analytics, unlimited goals, CSV export, and more.</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
        </TouchableOpacity>
      )}
      {isPremium && (
        <TouchableOpacity style={styles.menuItem} onPress={exportCSV}>
          <Ionicons name="download" size={22} color={Colors.textSecondary} />
          <Text style={styles.menuText}>Export CSV</Text>
          <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
        </TouchableOpacity>
      )}
      <TouchableOpacity style={styles.menuItem} onPress={() => setCurrencyModal(true)}>
        <Ionicons name="cash" size={22} color={Colors.textSecondary} />
        <Text style={styles.menuText}>Currency</Text>
        <Text style={styles.menuValue}>{CURRENCIES[currency]?.flag} {currency}</Text>
        <Ionicons name="chevron-forward" size={20} color={Colors.textLight} style={{ marginLeft: 8 }} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuItem} onPress={() => Alert.alert('Theme', 'This is a demo toggle.', [{ text: 'OK' }])}>
        <Ionicons name="moon" size={22} color={Colors.textSecondary} />
        <Text style={styles.menuText}>Theme Toggle</Text>
        <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Notifications')}>
        <Ionicons name="notifications" size={22} color={Colors.textSecondary} />
        <Text style={styles.menuText}>Notifications</Text>
        <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuItem} onPress={logout}>
        <Ionicons name="log-out" size={22} color={Colors.danger} />
        <Text style={[styles.menuText, { color: Colors.danger }]}>Logout</Text>
        <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
      </TouchableOpacity>
      <TouchableOpacity style={[styles.menuItem, { marginTop: Spacing.lg }]} onPress={handleDelete}>
        <Ionicons name="trash" size={22} color={Colors.danger} />
        <Text style={[styles.menuText, { color: Colors.danger }]}>Delete Account (Demo)</Text>
        <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
      </TouchableOpacity>
      <Modal visible={upgradeModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Premium Benefits</Text>
            <View style={styles.benefit}><Ionicons name="checkmark" size={20} color={Colors.success} /><Text style={styles.benefitText}>Advanced analytics & charts</Text></View>
            <View style={styles.benefit}><Ionicons name="checkmark" size={20} color={Colors.success} /><Text style={styles.benefitText}>Spending trends & predictions</Text></View>
            <View style={styles.benefit}><Ionicons name="checkmark" size={20} color={Colors.success} /><Text style={styles.benefitText}>Unlimited savings goals</Text></View>
            <View style={styles.benefit}><Ionicons name="checkmark" size={20} color={Colors.success} /><Text style={styles.benefitText}>Export reports as CSV</Text></View>
            <View style={styles.benefit}><Ionicons name="checkmark" size={20} color={Colors.success} /><Text style={styles.benefitText}>Ad-free experience</Text></View>
            <Text style={styles.modalHint}>In this demo, use premium@demoapp.com to unlock these features instantly.</Text>
            <Button title="Close" onPress={() => setUpgradeModal(false)} />
          </View>
        </View>
      </Modal>

      <Modal visible={currencyModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Select Currency</Text>
            <ScrollView style={styles.currencyList}>
              {Object.entries(CURRENCIES).map(([code, info]) => (
                <TouchableOpacity
                  key={code}
                  style={[styles.currencyItem, currency === code && styles.currencyItemSelected]}
                  onPress={() => { changeCurrency(code); setCurrencyModal(false); }}
                >
                  <Text style={styles.currencyFlag}>{info.flag}</Text>
                  <View style={styles.currencyInfo}>
                    <Text style={styles.currencyCode}>{code}</Text>
                    <Text style={styles.currencyName}>{info.name}</Text>
                  </View>
                  <Text style={styles.currencySymbol}>{info.symbol}</Text>
                  {currency === code && <Ionicons name="checkmark" size={22} color={Colors.primary} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Button title="Close" onPress={() => setCurrencyModal(false)} style={{ marginTop: Spacing.md }} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  avatar: { alignItems: 'center', marginVertical: Spacing.lg },
  name: { ...Typography.h2, marginTop: Spacing.sm },
  email: { ...Typography.caption, color: Colors.textSecondary },
  premiumBadge: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: 20, marginTop: Spacing.sm },
  premiumText: { color: '#fff', ...Typography.caption, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm },
  label: { ...Typography.body, color: Colors.textSecondary },
  value: { ...Typography.body, fontWeight: '700' },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.sm },
  upgradeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primaryLight, padding: Spacing.md, borderRadius: 12, marginVertical: Spacing.md },
  upgradeTextWrap: { flex: 1, marginLeft: Spacing.md },
  upgradeTitle: { ...Typography.body, fontWeight: '700', color: Colors.primaryDark },
  upgradeBody: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: 12, marginTop: Spacing.sm },
  menuText: { flex: 1, marginLeft: Spacing.md, ...Typography.body },
  menuValue: { ...Typography.caption, color: Colors.textSecondary },
  currencyList: { maxHeight: 400, marginVertical: Spacing.md },
  currencyItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderRadius: 12, marginBottom: Spacing.xs, borderWidth: 1, borderColor: Colors.border },
  currencyItemSelected: { backgroundColor: Colors.primaryLight, borderColor: Colors.primary },
  currencyFlag: { fontSize: 24, marginRight: Spacing.md },
  currencyInfo: { flex: 1 },
  currencyCode: { ...Typography.body, fontWeight: '700' },
  currencyName: { ...Typography.caption, color: Colors.textSecondary },
  currencySymbol: { ...Typography.body, color: Colors.textSecondary, marginRight: Spacing.sm },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: Spacing.lg },
  modal: { backgroundColor: Colors.surface, borderRadius: 24, padding: Spacing.lg },
  modalTitle: { ...Typography.h2, marginBottom: Spacing.md },
  benefit: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.xs },
  benefitText: { marginLeft: Spacing.sm, ...Typography.body },
  modalHint: { ...Typography.caption, color: Colors.textSecondary, marginTop: Spacing.lg, marginBottom: Spacing.md, textAlign: 'center' },
});
