import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Colors, Typography, Spacing } from '../constants/theme';
import Card from '../components/Card';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    color: Colors.textSecondary,
    icon: 'happy-outline',
    features: [
      'Basic expense tracking',
      'Up to 3 cards (Digital + 2 custom)',
      'Up to 5 savings goals',
      'Up to 5 budgets',
      'Standard reports',
      'Ad-supported experience',
    ],
    notIncluded: [
      'More than 3 cards',
      'More than 5 goals/budgets',
      'CSV export',
      'Smart recommendations',
      'Priority support',
    ],
  },
  {
    id: 'plus',
    name: 'Plus',
    price: '$4.99',
    period: 'month',
    color: Colors.primary,
    icon: 'star-outline',
    features: [
      'Everything in Free',
      'Up to 7 cards (Digital + 6 custom)',
      'Up to 10 savings goals',
      'Up to 10 budgets',
      'CSV export',
      'Ad-free experience',
    ],
    notIncluded: [
      'More than 7 cards',
      'More than 10 goals/budgets',
      'AI-powered predictions',
      'Investment tracking',
      'Priority support',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$9.99',
    period: 'month',
    color: Colors.accent,
    icon: 'diamond-outline',
    popular: true,
    features: [
      'Everything in Plus',
      'Up to 15 cards (Digital + 14 custom)',
      'Up to 20 savings goals',
      'Up to 20 budgets',
      'AI-Upgrade to PRO for spending pie chartions',
      'Investment portfolio tracking',
      'Family sharing (5 members)',
      'Bill reminders & autopay',
      'Tax reports',
      'Priority 24/7 support',
    ],
    notIncluded: [],
  },
];

export default function SubscriptionScreen() {
  const { user, isPremium, role } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState(role || 'free');

  const handleSelect = (planId) => {
    if (planId === 'free') {
      Alert.alert('Current Plan', 'You are already on the Free plan.');
      return;
    }
    Alert.alert(
      'Demo Mode',
      `In a real app, this would subscribe you to the ${planId === 'plus' ? 'Plus' : 'PRO'} plan.\n\nTo unlock premium features in this demo, use:\npremium@demoapp.com / Premium1234!`,
      [{ text: 'OK' }]
    );
  };

  const getCurrentPlan = () => {
    if (!isPremium) return 'free';
    return role || 'plus';
  };

  const currentPlan = getCurrentPlan();

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: Spacing.md }}>
      <Text style={styles.title}>Choose PRO</Text>
      <Text style={styles.subtitle}>Select the perfect plan for your financial journey</Text>

      {PLANS.map((plan) => {
        const isCurrent = currentPlan === plan.id;
        const isSelected = selectedPlan === plan.id;

        return (
          <TouchableOpacity
            key={plan.id}
            style={[
              styles.planCard,
              isSelected && styles.planCardSelected,
              plan.popular && styles.planCardPopular,
            ]}
            onPress={() => setSelectedPlan(plan.id)}
          >
            {plan.popular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularText}>MOST POPULAR</Text>
              </View>
            )}

            <View style={styles.planHeader}>
              <View style={[styles.iconWrap, { backgroundColor: plan.color + '20' }]}>
                <Ionicons name={plan.icon} size={28} color={plan.color} />
              </View>
              <View style={styles.planTitleWrap}>
                <Text style={styles.planName}>{plan.name}</Text>
                <View style={styles.priceRow}>
                  <Text style={[styles.planPrice, { color: plan.color }]}>{plan.price}</Text>
                  <Text style={styles.planPeriod}>/{plan.period}</Text>
                </View>
              </View>
              {isCurrent && (
                <View style={styles.currentBadge}>
                  <Text style={styles.currentText}>CURRENT</Text>
                </View>
              )}
            </View>

            <View style={styles.divider} />

            <View style={styles.featuresSection}>
              <Text style={styles.featuresTitle}>What's included:</Text>
              {plan.features.map((feature, idx) => (
                <View key={idx} style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            {plan.notIncluded.length > 0 && (
              <View style={styles.notIncludedSection}>
                <Text style={styles.notIncludedTitle}>Not included:</Text>
                {plan.notIncluded.map((item, idx) => (
                  <View key={idx} style={styles.featureRow}>
                    <Ionicons name="close-circle" size={18} color={Colors.textLight} />
                    <Text style={styles.notIncludedText}>{item}</Text>
                  </View>
                ))}
              </View>
            )}

            <Button
              title={isCurrent ? 'Current Plan' : 'Select Plan'}
              onPress={() => handleSelect(plan.id)}
              variant={isCurrent ? 'secondary' : 'primary'}
              style={[styles.selectBtn, isCurrent && styles.currentBtn]}
              disabled={isCurrent}
            />
          </TouchableOpacity>
        );
      })}

      <View style={styles.footer}>
        <Ionicons name="shield-checkmark" size={24} color={Colors.success} />
        <Text style={styles.footerText}>Secure payment • CPRO Analytics Lockeday money-back guarantee</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  title: { ...Typography.h2, textAlign: 'center', marginTop: Spacing.md },
  subtitle: { ...Typography.caption, textAlign: 'center', color: Colors.textSecondary, marginBottom: Spacing.lg },
  planCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.border,
    position: 'relative',
  },
  planCardSelected: {
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  planCardPopular: {
    borderColor: Colors.accent,
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    right: Spacing.lg,
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 20,
  },
  popularText: {
    color: Colors.textOnDark,
    ...Typography.small,
    fontWeight: '700',
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planTitleWrap: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  planName: {
    ...Typography.h3,
    fontWeight: '700',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 4,
  },
  planPrice: {
    ...Typography.h2,
    fontWeight: '700',
  },
  planPeriod: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  currentBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 8,
  },
  currentText: {
    color: Colors.primary,
    ...Typography.small,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
  featuresSection: {
    marginBottom: Spacing.md,
  },
  featuresTitle: {
    ...Typography.body,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    color: Colors.text,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  featureText: {
    ...Typography.caption,
    marginLeft: Spacing.sm,
    color: Colors.text,
  },
  notIncludedSection: {
    marginBottom: Spacing.md,
  },
  notIncludedTitle: {
    ...Typography.caption,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    color: Colors.textSecondary,
  },
  notIncludedText: {
    ...Typography.caption,
    marginLeft: Spacing.sm,
    color: Colors.textLight,
    textDecorationLine: 'line-through',
  },
  selectBtn: {
    marginTop: Spacing.sm,
  },
  currentBtn: {
    opacity: 0.6,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    marginTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  footerText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginLeft: Spacing.sm,
    textAlign: 'center',
  },
});
