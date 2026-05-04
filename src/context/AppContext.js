import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

const AppContext = createContext(null);

const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Entertainment', 'Health', 'Education', 'Savings', 'Salary', 'Other'];

const SAMPLE_NOTIFICATIONS = [
  { id: 'sn1', title: 'Budget Alert', message: 'You are close to your food budget this week.', read: false, createdAt: new Date().toISOString() },
  { id: 'sn2', title: 'Goal Progress', message: 'Your savings goal is 70% complete.', read: false, createdAt: new Date().toISOString() },
  { id: 'sn3', title: 'Spending Insight', message: 'You spent more than usual on shopping this month.', read: false, createdAt: new Date().toISOString() },
];

const SAMPLE_GOALS = [
  { id: 'sg1', name: 'Emergency Fund', targetAmount: 5000, currentAmount: 1800, deadline: new Date(Date.now() + 86400000 * 180).toISOString(), status: 'active' },
  { id: 'sg2', name: 'New Phone', targetAmount: 30000, currentAmount: 9200, deadline: new Date(Date.now() + 86400000 * 365).toISOString(), status: 'active' },
];

const SAMPLE_TRANSACTIONS = [
  { id: 'st1', type: 'income', amount: 3500, category: 'Salary', description: 'Monthly salary', date: new Date().toISOString().slice(0,10), createdAt: new Date().toISOString() },
  { id: 'st2', type: 'expense', amount: 120, category: 'Food', description: 'Groceries', date: new Date().toISOString().slice(0,10), createdAt: new Date().toISOString() },
  { id: 'st3', type: 'expense', amount: 45, category: 'Transport', description: 'Gas', date: new Date().toISOString().slice(0,10), createdAt: new Date().toISOString() },
  { id: 'st4', type: 'expense', amount: 200, category: 'Bills', description: 'Electricity', date: new Date().toISOString().slice(0,10), createdAt: new Date().toISOString() },
];

const SAMPLE_BUDGETS = [
  { id: 'sb1', name: 'Food Budget', limit: 500, category: 'Food', month: new Date().toISOString().slice(0,7), spent: 120 },
  { id: 'sb2', name: 'Transport Budget', limit: 300, category: 'Transport', month: new Date().toISOString().slice(0,7), spent: 45 },
];

export const CURRENCIES = {
  USD: { symbol: '$', name: 'US Dollar', flag: '🇺🇸' },
  PHP: { symbol: '₱', name: 'Philippine Peso', flag: '🇵🇭' },
  HKD: { symbol: 'HK$', name: 'Hong Kong Dollar', flag: '🇭🇰' },
  GBP: { symbol: '£', name: 'British Pound', flag: '🇬🇧' },
  EUR: { symbol: '€', name: 'Euro', flag: '🇪🇺' },
  JPY: { symbol: '¥', name: 'Japanese Yen', flag: '🇯🇵' },
  SGD: { symbol: 'S$', name: 'Singapore Dollar', flag: '🇸🇬' },
  AUD: { symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺' },
  CAD: { symbol: 'C$', name: 'Canadian Dollar', flag: '🇨🇦' },
  CNY: { symbol: '¥', name: 'Chinese Yuan', flag: '🇨🇳' },
  KRW: { symbol: '₩', name: 'Korean Won', flag: '🇰🇷' },
  INR: { symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳' },
  THB: { symbol: '฿', name: 'Thai Baht', flag: '🇹🇭' },
  MYR: { symbol: 'RM', name: 'Malaysian Ringgit', flag: '🇲🇾' },
  IDR: { symbol: 'Rp', name: 'Indonesian Rupiah', flag: '🇮🇩' },
  VND: { symbol: '₫', name: 'Vietnamese Dong', flag: '🇻🇳' },
};

export const BANKS = {
  BDO: { name: 'BDO Unibank', code: 'BDO', color: '#0047AB', country: 'PH' },
  PNB: { name: 'PNB', code: 'PNB', color: '#003366', country: 'PH' },
  BPI: { name: 'Bank of the Philippine Islands', code: 'BPI', color: '#8B0000', country: 'PH' },
  Metrobank: { name: 'Metrobank', code: 'Metrobank', color: '#1E90FF', country: 'PH' },
  RCBC: { name: 'RCBC', code: 'RCBC', color: '#228B22', country: 'PH' },
  UnionBank: { name: 'UnionBank', code: 'UnionBank', color: '#FF8C00', country: 'PH' },
  SecurityBank: { name: 'Security Bank', code: 'SecurityBank', color: '#4169E1', country: 'PH' },
  ChinaBank: { name: 'China Bank', code: 'ChinaBank', color: '#C41E3A', country: 'PH' },
  Landbank: { name: 'Landbank', code: 'Landbank', color: '#006400', country: 'PH' },
  GCash: { name: 'GCash', code: 'GCash', color: '#0000CD', country: 'PH' },
  Maya: { name: 'Maya', code: 'Maya', color: '#00CED1', country: 'PH' },
  Wise: { name: 'Wise', code: 'Wise', color: '#00BFFF', country: 'Global' },
  PayPal: { name: 'PayPal', code: 'PayPal', color: '#003087', country: 'Global' },
  Chase: { name: 'Chase', code: 'Chase', color: '#0066CC', country: 'US' },
  Citibank: { name: 'Citibank', code: 'Citibank', color: '#00A3E0', country: 'US' },
  HSBC: { name: 'HSBC', code: 'HSBC', color: '#DB0011', country: 'Global' },
};

export const CARD_LIMITS = {
  free: 3,
  plus: 7,
  pro: 10,
};

export function AppProvider({ children }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [cards, setCards] = useState([]);
  const [categories] = useState(DEFAULT_CATEGORIES);
  const [appLoading, setAppLoading] = useState(true);
  const [currency, setCurrency] = useState('PHP');

  // Exchange rates (base: PHP)
  const EXCHANGE_RATES = {
    PHP: 1,
    USD: 0.017,      // 1 PHP = 0.017 USD
    HKD: 0.133,      // 1 PHP = 0.133 HKD
    GBP: 0.013,      // 1 PHP = 0.013 GBP
    EUR: 0.016,      // 1 PHP = 0.016 EUR
    JPY: 2.62,       // 1 PHP = 2.62 JPY
    SGD: 0.023,      // 1 PHP = 0.023 SGD
    AUD: 0.026,      // 1 PHP = 0.026 AUD
    CAD: 0.024,      // 1 PHP = 0.024 CAD
    CNY: 0.122,      // 1 PHP = 0.122 CNY
    KRW: 23.5,       // 1 PHP = 23.5 KRW
    INR: 1.43,       // 1 PHP = 1.43 INR
    THB: 0.62,       // 1 PHP = 0.62 THB
    MYR: 0.079,      // 1 PHP = 0.079 MYR
    IDR: 268,        // 1 PHP = 268 IDR
    VND: 428,        // 1 PHP = 428 VND
  };

  const uid = user?.id || '';

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setBudgets([]);
      setGoals([]);
      setNotifications([]);
      setAppLoading(false);
      return;
    }
    const load = async () => {
      const [t, b, g, n, c, cd] = await Promise.all([
        AsyncStorage.getItem('transactions_' + uid),
        AsyncStorage.getItem('budgets_' + uid),
        AsyncStorage.getItem('goals_' + uid),
        AsyncStorage.getItem('notifications_' + uid),
        AsyncStorage.getItem('currency_' + uid),
        AsyncStorage.getItem('cards_' + uid),
      ]);
      setTransactions(t ? JSON.parse(t) : SAMPLE_TRANSACTIONS.map(tx => ({ ...tx, id: tx.id + '_' + uid, userId: uid })));
      setBudgets(b ? JSON.parse(b) : SAMPLE_BUDGETS.map(bu => ({ ...bu, id: bu.id + '_' + uid, userId: uid })));
      setGoals(g ? JSON.parse(g) : SAMPLE_GOALS.map(gl => ({ ...gl, id: gl.id + '_' + uid, userId: uid })));
      setNotifications(n ? JSON.parse(n) : SAMPLE_NOTIFICATIONS.map(sn => ({ ...sn, id: sn.id + '_' + uid, userId: uid })));
      setCards(cd ? JSON.parse(cd) : []);
      if (c) setCurrency(c);
      setAppLoading(false);
    };
    load();
  }, [user]);

  const persist = async (key, value) => {
    if (user) await AsyncStorage.setItem(key + '_' + uid, JSON.stringify(value));
  };

  // Transactions
  const addTransaction = async (tx) => {
    const newTx = { id: Date.now().toString(), userId: uid, createdAt: new Date().toISOString(), ...tx };
    const next = [newTx, ...transactions];
    setTransactions(next);
    await persist('transactions', next);
    await checkBudgetAlerts(next);
  };
  const editTransaction = async (id, updates) => {
    const next = transactions.map(t => t.id === id ? { ...t, ...updates } : t);
    setTransactions(next);
    await persist('transactions', next);
  };
  const deleteTransaction = async (id) => {
    const next = transactions.filter(t => t.id !== id);
    setTransactions(next);
    await persist('transactions', next);
  };

  // Budgets
  const addBudget = async (b) => {
    const newB = { id: Date.now().toString(), userId: uid, spent: 0, ...b };
    const next = [...budgets, newB];
    setBudgets(next);
    await persist('budgets', next);
  };
  const editBudget = async (id, updates) => {
    const next = budgets.map(b => b.id === id ? { ...b, ...updates } : b);
    setBudgets(next);
    await persist('budgets', next);
  };
  const deleteBudget = async (id) => {
    const next = budgets.filter(b => b.id !== id);
    setBudgets(next);
    await persist('budgets', next);
  };
  const recalcBudgets = (txs) => {
    const month = new Date().toISOString().slice(0, 7);
    const next = budgets.map(b => {
      const spent = txs
        .filter(t => t.type === 'expense' && t.category === b.category && t.date?.startsWith(b.month || month))
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
      return { ...b, spent };
    });
    setBudgets(next);
    persist('budgets', next);
  };

  // Goals
  const addGoal = async (g) => {
    const newG = { id: Date.now().toString(), userId: uid, status: 'active', currentAmount: 0, ...g };
    const next = [...goals, newG];
    setGoals(next);
    await persist('goals', next);
  };
  const editGoal = async (id, updates) => {
    const next = goals.map(g => g.id === id ? { ...g, ...updates } : g);
    setGoals(next);
    await persist('goals', next);
  };
  const deleteGoal = async (id) => {
    const next = goals.filter(g => g.id !== id);
    setGoals(next);
    await persist('goals', next);
  };
  const addGoalProgress = async (id, amount) => {
    const next = goals.map(g => {
      if (g.id !== id) return g;
      const current = (g.currentAmount || 0) + amount;
      const status = current >= g.targetAmount ? 'completed' : 'active';
      return { ...g, currentAmount: current, status };
    });
    setGoals(next);
    await persist('goals', next);
    const completed = next.find(g => g.id === id && g.status === 'completed');
    if (completed) addNotification('Goal Completed!', `You reached your ${completed.name} goal!`);
  };

  // Notifications
  const addNotification = async (title, message) => {
    const newN = { id: Date.now().toString(), userId: uid, title, message, read: false, createdAt: new Date().toISOString() };
    const next = [newN, ...notifications];
    setNotifications(next);
    await persist('notifications', next);
  };
  const markRead = async (id) => {
    const next = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(next);
    await persist('notifications', next);
  };
  const clearNotifications = async () => {
    setNotifications([]);
    await persist('notifications', []);
  };

  const checkBudgetAlerts = async (txs) => {
    const month = new Date().toISOString().slice(0, 7);
    budgets.forEach(b => {
      const spent = txs
        .filter(t => t.type === 'expense' && t.category === b.category && t.date?.startsWith(b.month || month))
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
      if (spent >= b.limit * 0.9 && spent < b.limit) {
        addNotification('Budget Warning', `You are close to your ${b.name} budget limit.`);
      } else if (spent >= b.limit) {
        addNotification('Budget Exceeded', `You have exceeded your ${b.name} budget limit.`);
      }
    });
    const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    if (income - expense < 0) {
      addNotification('Low Balance', 'Your balance has gone below zero.');
    }
  };

  useEffect(() => {
    if (user && transactions.length > 0) recalcBudgets(transactions);
  }, [transactions]);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const balance = totalIncome - totalExpense;

  const changeCurrency = async (newCurrency) => {
    setCurrency(newCurrency);
    if (user) await AsyncStorage.setItem('currency_' + uid, newCurrency);
  };

  // Cards
  const addCard = async (card) => {
    const newCard = { id: Date.now().toString(), userId: uid, createdAt: new Date().toISOString(), ...card };
    const next = [...cards, newCard];
    setCards(next);
    await persist('cards', next);
  };
  const editCard = async (id, updates) => {
    const next = cards.map(c => c.id === id ? { ...c, ...updates } : c);
    setCards(next);
    await persist('cards', next);
  };
  const deleteCard = async (id) => {
    const next = cards.filter(c => c.id !== id);
    setCards(next);
    await persist('cards', next);
  };
  const getCardBalance = (cardId) => {
    const cardTxs = transactions.filter(t => t.cardId === cardId);
    const income = cardTxs.filter(t => t.type === 'income').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const expense = cardTxs.filter(t => t.type === 'expense').reduce((s, t) => s + (Number(t.amount) || 0), 0);
    return income - expense;
  };

  const formatMoney = (amount) => {
    const sym = CURRENCIES[currency]?.symbol || '₱';
    // Convert from PHP base to target currency
    const rate = EXCHANGE_RATES[currency] || 1;
    const converted = Number(amount) * rate;
    return sym + converted.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  };

  return (
    <AppContext.Provider value={{
      transactions, addTransaction, editTransaction, deleteTransaction,
      budgets, addBudget, editBudget, deleteBudget,
      goals, addGoal, editGoal, deleteGoal, addGoalProgress,
      notifications, addNotification, markRead, clearNotifications,
      cards, addCard, editCard, deleteCard, getCardBalance,
      categories, totalIncome, totalExpense, balance, appLoading,
      currency, changeCurrency, formatMoney, CURRENCIES, BANKS, CARD_LIMITS,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
