import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 80;

export default function HomeDashboard({ navigation }) {
  const { user, isPremium } = useAuth();
  const { transactions, budgets, goals, balance, totalIncome, totalExpense, notifications, formatMoney, cards, getCardBalance, BANKS } = useApp();
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  const recent = transactions.slice(0, 5);
  const activeGoals = goals.filter(g => g.status === 'active').slice(0, 2);
  const unread = notifications.filter(n => !n.read).length;

  // Build card data for carousel (include Digital Acc + user cards)
  const digitalAccCard = { 
    id: 'digital', 
    type: 'digital', 
    name: 'Digital Acc', 
    bank: 'Default Account', 
    balance, 
    income: totalIncome, 
    expense: totalExpense,
    isDefault: true 
  };
  
  const cardData = [
    digitalAccCard,
    ...cards.map(c => {
      const cardTxs = transactions.filter(t => t.cardId === c.id);
      const income = cardTxs.filter(t => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const expense = cardTxs.filter(t => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
      return {
        id: c.id,
        type: 'card',
        name: c.name,
        bank: c.bank,
        balance: income - expense,
        income,
        expense,
        bankInfo: BANKS[c.bank],
      };
    }),
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: Spacing.md, paddingTop: 50 }}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greet}>Hello, {user?.name || 'User'}</Text>
          <Text style={styles.role}>{isPremium ? 'Premium Member' : 'Free Account'}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.bellWrap}>
          <Ionicons name="notifications-outline" size={24} color={Colors.text} />
          {unread > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{unread}</Text></View>}
        </TouchableOpacity>
      </View>

      {/* Swipeable Cards Carousel */}
      <View style={styles.carouselContainer}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={(e) => {
            const offset = e.nativeEvent.contentOffset.x;
            const index = Math.round(offset / (CARD_WIDTH + 16));
            setActiveCardIndex(index);
          }}
          scrollEventThrottle={16}
          contentContainerStyle={[styles.carouselContent, { paddingHorizontal: (SCREEN_WIDTH - CARD_WIDTH) / 2 - Spacing.md }]}
          decelerationRate="fast"
          snapToInterval={CARD_WIDTH + 16}
        >
          {cardData.map((card, index) => (
            <View key={card.id} style={[styles.creditCard, { width: CARD_WIDTH, marginRight: index === cardData.length - 1 ? 0 : 16 }]}>
              <View style={[styles.cardGradient, card.type === 'digital' ? styles.digitalGradient : styles.dynamicGradient(card.bankInfo?.color || Colors.primary)]}>
                <View style={styles.cardPattern}>
                  <View style={styles.cardHeader}>
                    <Ionicons name="card" size={28} color="#FFF" />
                    <View style={styles.bankBadge}>
                      <Text style={styles.bankBadgeText}>
                        {card.type === 'digital' ? 'DIGITAL' : card.bankInfo?.name || card.bank}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.cardLabel}>{card.name}</Text>
                  <Text style={styles.cardBalance}>{formatMoney(card.balance)}</Text>
                  <View style={styles.cardFooter}>
                    <View>
                      <Text style={styles.cardFooterLabel}>INCOME</Text>
                      <Text style={styles.cardFooterValue}>{formatMoney(card.income)}</Text>
                    </View>
                    <View>
                      <Text style={styles.cardFooterLabel}>EXPENSE</Text>
                      <Text style={styles.cardFooterValue}>{formatMoney(card.expense)}</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
        
        {/* Card Indicators */}
        <View style={styles.indicators}>
          {cardData.map((_, index) => (
            <View
              key={index}
              style={[styles.indicator, activeCardIndex === index && styles.indicatorActive]}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickRow}>
          <TouchableOpacity style={styles.quickBtn} onPress={() => navigation.navigate('Transactions', { add: true })}>
            <Ionicons name="add-circle" size={28} color={Colors.primary} />
            <Text style={styles.quickText}>Add</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickBtn} onPress={() => navigation.navigate('Insights')}>
            <Ionicons name="bar-chart" size={28} color={Colors.primary} />
            <Text style={styles.quickText}>Insights</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickBtn} onPress={() => navigation.navigate('Goals')}>
            <Ionicons name="flag" size={28} color={Colors.primary} />
            <Text style={styles.quickText}>Goals</Text>
          </TouchableOpacity>
        </View>
      </View>

      {!isPremium && (
        <TouchableOpacity style={styles.subscriptionBtn} onPress={() => navigation.navigate('Subscription')}>
          <Ionicons name="sparkles" size={24} color={Colors.primary} />
          <View style={styles.subscriptionTextWrap}>
            <Text style={styles.subscriptionTitle}>Upgrade Your Plan</Text>
            <Text style={styles.subscriptionDesc}>View all subscription options</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
        </TouchableOpacity>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Budget Progress</Text>
        {budgets.length === 0 && <Text style={styles.empty}>No budgets yet. Go to Budgets to create one.</Text>}
        {budgets.map(b => {
          const pct = Math.min(100, Math.round((b.spent / b.limit) * 100));
          const color = pct >= 100 ? Colors.danger : pct >= 80 ? Colors.warning : Colors.primary;
          return (
            <Card key={b.id} style={styles.budgetCard}>
              <View style={styles.budgetRow}>
                <Text style={styles.budgetName}>{b.name}</Text>
                <Text style={[styles.budgetPct, { color }]}>{pct}%</Text>
              </View>
              <View style={styles.barBg}>
                <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
              </View>
              <Text style={styles.budgetMeta}>{formatMoney(b.spent)} / {formatMoney(b.limit)}</Text>
            </Card>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {recent.length === 0 && <Text style={styles.empty}>No transactions yet.</Text>}
        {recent.map(t => (
          <Card key={t.id} style={styles.txCard}>
            <View style={styles.txRow}>
              <View style={styles.txLeft}>
                <Text style={styles.txCat}>{t.category}</Text>
                <Text style={styles.txDesc}>{t.description || '-'}</Text>
                <Text style={styles.txDate}>{t.date}</Text>
              </View>
              <Text style={[styles.txAmount, t.type === 'income' ? styles.income : styles.expense]}>
                {t.type === 'income' ? '+' : '-'}{formatMoney(t.amount)}
              </Text>
            </View>
          </Card>
        ))}
      </View>

      {activeGoals.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Savings Goals</Text>
          {activeGoals.map(g => {
            const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
            return (
              <Card key={g.id}>
                <Text style={styles.goalName}>{g.name}</Text>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${pct}%` }]} />
                </View>
                <Text style={styles.budgetMeta}>{formatMoney(g.currentAmount)} / {formatMoney(g.targetAmount)} ({pct}%)</Text>
              </Card>
            );
          })}
        </View>
      )}

      {!isPremium && (
        <>
          <View style={styles.adPlaceholder}>
            <Text style={styles.adLabel}>Ad Placeholder</Text>
            <Text style={styles.adText}>Go Premium to enjoy an ad-free experience.</Text>
          </View>
          <TouchableOpacity style={styles.upgradeCard} onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.upgradeText}>Upgrade to Premium for advanced insights and smarter savings tools.</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.primary} />
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  greet: { ...Typography.h3 },
  role: { ...Typography.caption, color: Colors.primary },
  bellWrap: { position: 'relative' },
  badge: { position: 'absolute', top: -4, right: -4, backgroundColor: Colors.danger, borderRadius: 10, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  creditCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    marginRight: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  cardGradient: {
    backgroundColor: Colors.primary,
    padding: Spacing.lg,
    borderRadius: 20,
  },
  digitalGradient: {
    backgroundColor: '#0D9488',
    padding: Spacing.lg,
    borderRadius: 20,
  },
  dynamicGradient: (color) => ({
    backgroundColor: color,
    padding: Spacing.lg,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  }),
  cardPattern: {
    position: 'relative',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  cardChip: {
    marginLeft: Spacing.sm,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.95,
  },
  cardLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.xs,
    opacity: 0.9,
  },
  cardBalance: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '800',
    marginBottom: Spacing.lg,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardFooterLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 2,
    opacity: 0.8,
  },
  cardFooterValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  bankBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  balanceCard: { backgroundColor: Colors.primary },
  label: { color: Colors.textOnDark, opacity: 0.9, ...Typography.caption },
  balance: { color: Colors.textOnDark, ...Typography.h1, marginVertical: Spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.sm },
  incomeCol: { alignItems: 'flex-start' },
  expenseCol: { alignItems: 'flex-end' },
  smallLabel: { color: Colors.textOnDark, opacity: 0.8, ...Typography.caption },
  income: { color: Colors.textOnDark, ...Typography.body, fontWeight: '700' },
  expense: { color: Colors.textOnDark, ...Typography.body, fontWeight: '700' },
  section: { marginTop: Spacing.lg },
  sectionTitle: { ...Typography.h3, marginBottom: Spacing.sm },
  quickRow: { flexDirection: 'row', justifyContent: 'space-around' },
  quickBtn: { alignItems: 'center', padding: Spacing.md, backgroundColor: Colors.surface, borderRadius: 12, width: '30%' },
  quickText: { ...Typography.caption, marginTop: Spacing.xs, color: Colors.primary, fontWeight: '600' },
  empty: { ...Typography.caption, color: Colors.textLight, textAlign: 'center', marginVertical: Spacing.md },
  budgetCard: { marginVertical: Spacing.xs },
  budgetRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  budgetName: { ...Typography.body, fontWeight: '600' },
  budgetPct: { ...Typography.body, fontWeight: '700' },
  barBg: { height: 8, backgroundColor: Colors.border, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, backgroundColor: Colors.primary, borderRadius: 4 },
  budgetMeta: { ...Typography.caption, marginTop: Spacing.xs, color: Colors.textSecondary },
  txCard: { marginVertical: Spacing.xs },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  txLeft: { flex: 1 },
  txCat: { ...Typography.body, fontWeight: '600' },
  txDesc: { ...Typography.caption, color: Colors.textSecondary },
  txDate: { ...Typography.small, color: Colors.textLight, marginTop: 2 },
  txAmount: { ...Typography.body, fontWeight: '700' },
  goalName: { ...Typography.body, fontWeight: '600', marginBottom: Spacing.sm },
  upgradeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primaryLight, padding: Spacing.md, borderRadius: 12, marginTop: Spacing.lg, marginBottom: Spacing.xl },
  upgradeText: { flex: 1, ...Typography.body, color: Colors.primaryDark, fontWeight: '600', marginRight: Spacing.sm },
  adPlaceholder: { backgroundColor: '#F1F5F9', borderRadius: 12, padding: Spacing.md, marginTop: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.border, borderStyle: 'dashed' },
  adLabel: { ...Typography.caption, color: Colors.textLight, fontWeight: '700', marginBottom: Spacing.xs },
  adText: { ...Typography.small, color: Colors.textSecondary },
  subscriptionBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primaryLight, borderRadius: 12, padding: Spacing.md, marginTop: Spacing.md },
  subscriptionTextWrap: { flex: 1, marginLeft: Spacing.md },
  subscriptionTitle: { ...Typography.body, fontWeight: '700', color: Colors.primaryDark },
  subscriptionDesc: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  // Carousel styles
  carouselContainer: { marginBottom: Spacing.md },
  carouselContent: { paddingHorizontal: Spacing.md },
  totalGradient: {
    backgroundColor: Colors.primary,
    backgroundImage: 'linear-gradient(135deg, #0D9488 0%, #0F766E 50%, #115E59 100%)',
  },
  bankBadge: {
    marginLeft: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bankBadgeText: {
    color: Colors.textOnDark,
    ...Typography.caption,
    fontWeight: '600',
    fontSize: 10,
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
    marginHorizontal: 4,
  },
  indicatorActive: {
    backgroundColor: Colors.primary,
    width: 20,
  },
});
