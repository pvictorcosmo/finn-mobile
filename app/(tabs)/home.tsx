import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { getSummary, getTransactions } from '../../src/services/api';
import { Transaction } from '../../src/types';
import TransactionItem from '../../src/components/TransactionItem';
import { colors, spacing, fontSize } from '../../src/constants/theme';

function formatBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

export default function HomeScreen() {
  const [summary, setSummary] = useState('');
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todayTotal, setTodayTotal] = useState(0);
  const [monthTotal, setMonthTotal] = useState(0);

  const loadData = async () => {
    try {
      const [summaryData, todayTx, monthTx] = await Promise.all([
        getSummary(),
        getTransactions('today'),
        getTransactions('month', undefined, 5),
      ]);
      setSummary(summaryData.summary);
      setRecentTransactions(monthTx);
      setTodayTotal(todayTx.reduce((sum, t) => sum + t.amount, 0));
      setMonthTotal(monthTx.reduce((sum, t) => sum + t.amount, 0));
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={colors.primary} />}
    >
      <View style={styles.cardsRow}>
        <View style={[styles.card, { backgroundColor: colors.primaryBg }]}>
          <View style={styles.cardIcon}>
            <Ionicons name="today-outline" size={18} color={colors.primary} />
          </View>
          <Text style={styles.cardLabel}>Hoje</Text>
          <Text style={[styles.cardValue, { color: colors.primaryDark }]}>{formatBRL(todayTotal)}</Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.accentBg }]}>
          <View style={styles.cardIcon}>
            <Ionicons name="calendar-outline" size={18} color={colors.accent} />
          </View>
          <Text style={styles.cardLabel}>Este mes</Text>
          <Text style={[styles.cardValue, { color: colors.accent }]}>{formatBRL(monthTotal)}</Text>
        </View>
      </View>

      {summary ? (
        <View style={styles.summaryCard}>
          <View style={styles.sectionRow}>
            <Ionicons name="analytics-outline" size={16} color={colors.primary} />
            <Text style={styles.sectionLabel}>Resumo</Text>
          </View>
          <Text style={styles.summaryText}>{summary}</Text>
        </View>
      ) : null}

      <View style={styles.sectionRow}>
        <Ionicons name="time-outline" size={16} color={colors.primary} />
        <Text style={styles.sectionLabel}>Recentes</Text>
      </View>

      <View style={styles.listCard}>
        {recentTransactions.length === 0 ? (
          <Text style={styles.emptyText}>Nenhuma transacao este mes</Text>
        ) : (
          recentTransactions.map((t, i) => (
            <View key={t.id}>
              <TransactionItem item={t} />
              {i < recentTransactions.length - 1 && <View style={styles.divider} />}
            </View>
          ))
        )}
      </View>

      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  cardsRow: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 20, gap: 12 },
  card: {
    flex: 1,
    padding: 18,
    borderRadius: 16,
  },
  cardIcon: { marginBottom: 10 },
  cardLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  cardValue: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    marginTop: 20,
    padding: 18,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  summaryText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    marginTop: 10,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 10,
  },
  sectionLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  listCard: {
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    borderRadius: 14,
    overflow: 'hidden',
  },
  divider: { height: 0.5, backgroundColor: colors.border, marginLeft: 74 },
  emptyText: {
    textAlign: 'center',
    color: colors.textTertiary,
    padding: spacing.xl,
    fontSize: fontSize.sm,
  },
});
