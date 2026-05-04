import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Ionicons } from '@expo/vector-icons';
import { PieChart } from 'react-native-chart-kit';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function InsightsScreen({ navigation }) {
  const { isPremium, role } = useAuth();
  const { transactions, budgets, balance, totalIncome, totalExpense, formatMoney, cards, BANKS } = useApp();

  // Overall expenses by category
  const expenses = transactions.filter(t => t.type === 'expense');
  const catTotals = {};
  expenses.forEach(t => { catTotals[t.category] = (catTotals[t.category] || 0) + Number(t.amount); });
  const topCats = Object.entries(catTotals).sort((a,b) => b[1] - a[1]).slice(0,5);

  // Monthly trends
  const monthly = {};
  transactions.forEach(t => {
    const m = t.date?.slice(0,7) || 'Unknown';
    if (!monthly[m]) monthly[m] = { income: 0, expense: 0 };
    if (t.type === 'income') monthly[m].income += Number(t.amount);
    else monthly[m].expense += Number(t.amount);
  });
  const monthKeys = Object.keys(monthly).sort();

  // Per-card insights
  const getCardInsights = (cardId, cardName) => {
    const cardTxs = transactions.filter(t => t.cardId === cardId || (cardId === 'digital' && !t.cardId));
    const income = cardTxs.filter(t => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const expense = cardTxs.filter(t => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const cardCatTotals = {};
    cardTxs.filter(t => t.type === 'expense').forEach(t => {
      cardCatTotals[t.category] = (cardCatTotals[t.category] || 0) + Number(t.amount);
    });
    return { name: cardName, income, expense, balance: income - expense, categories: cardCatTotals };
  };

  const cardInsights = [
    getCardInsights('digital', 'Digital Acc'),
    ...cards.map(c => getCardInsights(c.id, c.name))
  ].filter(c => c.income > 0 || c.expense > 0);

  // Pie chart data for overall spending
  const pieData = Object.entries(catTotals).map(([cat, amt], index) => ({
    name: cat,
    amount: amt,
    color: Colors.chartColors[index % Colors.chartColors.length],
    legendFontColor: Colors.text,
    legendFontSize: 12,
  })).filter(d => d.amount > 0).slice(0, 6);

  return (
    <ScrollView style={styles.container} contentContentStyle={{ padding: Spacing.md, paddingTop: 50 }}>
      <Text style={styles.title}>Insights</Text>
      
      {/* Overall Summary */}
      <Card><Text style={styles.label}>Total Balance</Text><Text style={styles.big}>{formatMoney(balance)}</Text></Card>
      <View style={styles.row}>
        <Card style={styles.half}><Text style={styles.label}>Income</Text><Text style={[styles.big, { color: Colors.success }]}>{formatMoney(totalIncome)}</Text></Card>
        <Card style={styles.half}><Text style={styles.label}>Expenses</Text><Text style={[styles.big, { color: Colors.danger }]}>{formatMoney(totalExpense)}</Text></Card>
      </View>

      {/* Per-Card Insights */}
      <Text style={styles.sectionTitle}>Card Insights</Text>
      {cardInsights.length === 0 && <Text style={styles.empty}>No card transactions yet.</Text>}
      {cardInsights.map((card, idx) => (
        <Card key={idx} style={styles.cardInsight}>
          <Text style={styles.cardName}>{card.name}</Text>
          <View style={styles.cardStats}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Income</Text>
              <Text style={[styles.statValue, { color: Colors.success }]}>{formatMoney(card.income)}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Expense</Text>
              <Text style={[styles.statValue, { color: Colors.danger }]}>{formatMoney(card.expense)}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Balance</Text>
              <Text style={[styles.statValue, { color: card.balance >= 0 ? Colors.success : Colors.danger }]}>{formatMoney(Math.abs(card.balance))}</Text>
            </View>
          </View>
        </Card>
      ))}

      {/* Top Categories */}
      <Text style={styles.sectionTitle}>Top Spending Categories</Text>
      {topCats.length === 0 && <Text style={styles.empty}>No expense data yet.</Text>}
      {topCats.map(([cat, amt]) => (
        <Card key={cat}>
          <View style={styles.catRow}>
            <Text style={styles.catName}>{cat}</Text>
            <Text style={styles.catAmt}>{formatMoney(amt)}</Text>
          </View>
        </Card>
      ))}

      {isPremium ? (
        <>
          {/* Pie Chart for Pro */}
          {pieData.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Spending Distribution</Text>
              <Card style={styles.chartCard}>
                <PieChart
                  data={pieData}
                  width={SCREEN_WIDTH - 60}
                  height={200}
                  chartConfig={{
                    backgroundColor: Colors.surface,
                    backgroundGradientFrom: Colors.surface,
                    backgroundGradientTo: Colors.surface,
                    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  }}
                  accessor="amount"
                  backgroundColor="transparent"
                  paddingLeft="10"
                  hasLegend={true}
                />
              </Card>
            </>
          )}

          <Text style={styles.sectionTitle}>Monthly Trends</Text>
          {monthKeys.length === 0 && <Text style={styles.empty}>No data yet.</Text>}
          {monthKeys.map(m => (
            <Card key={m}>
              <Text style={styles.monthLabel}>{m}</Text>
              <View style={styles.monthRow}>
                <Text style={styles.incomeText}>{formatMoney(monthly[m].income)}</Text>
                <Text style={styles.expenseText}>{formatMoney(monthly[m].expense)}</Text>
              </View>
            </Card>
          ))}
          <Card style={styles.recCard}>
            <Text style={styles.recTitle}>Smart Recommendations</Text>
            <Text style={styles.recBody}>Reduce dining out to save ~{formatMoney(120)} based on your current spend.</Text>
          </Card>
        </>
      ) : (
        <View style={styles.locked}>
          <Ionicons name="lock-closed" size={32} color={Colors.textLight} />
          <Text style={styles.lockedTitle}>Advanced Analytics Locked</Text>
          <Text style={styles.lockedBody}>Upgrade to Premium for spending pie chart, monthly trends, and smart recommendations.</Text>
          <TouchableOpacity style={styles.upgradeBtn} onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.upgradeBtnText}>Upgrade to Premium</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  title: { ...Typography.h2, marginBottom: Spacing.md },
  label: { ...Typography.caption, color: Colors.textSecondary },
  big: { ...Typography.h2, fontWeight: '700', marginTop: Spacing.xs },
  row: { flexDirection: 'row', gap: Spacing.md },
  half: { flex: 1 },
  sectionTitle: { ...Typography.h3, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  empty: { textAlign: 'center', color: Colors.textLight, marginVertical: Spacing.md, ...Typography.body },
  catRow: { flexDirection: 'row', justifyContent: 'space-between' },
  catName: { ...Typography.body, fontWeight: '600' },
  catAmt: { ...Typography.body, fontWeight: '700', color: Colors.danger },
  monthLabel: { ...Typography.body, fontWeight: '600', marginBottom: Spacing.sm },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between' },
  incomeText: { color: Colors.success, ...Typography.body },
  expenseText: { color: Colors.danger, ...Typography.body },
  recCard: { backgroundColor: Colors.primaryLight },
  recTitle: { ...Typography.body, fontWeight: '700', color: Colors.primaryDark, marginBottom: Spacing.sm },
  recBody: { ...Typography.caption, color: Colors.textSecondary },
  cardInsight: { marginBottom: Spacing.sm },
  cardName: { ...Typography.body, fontWeight: '700', marginBottom: Spacing.sm },
  cardStats: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statLabel: { ...Typography.caption, color: Colors.textSecondary, marginBottom: 2 },
  statValue: { ...Typography.body, fontWeight: '700' },
  chartCard: { alignItems: 'center', paddingVertical: Spacing.md },
  locked: { alignItems: 'center', marginTop: Spacing.xl, padding: Spacing.lg },
  lockedTitle: { ...Typography.h3, marginTop: Spacing.md, color: Colors.textSecondary },
  lockedBody: { ...Typography.caption, textAlign: 'center', color: Colors.textLight, marginTop: Spacing.sm },
  upgradeBtn: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl, borderRadius: 12, marginTop: Spacing.lg },
  upgradeBtnText: { color: '#fff', ...Typography.body, fontWeight: '700' },
});
