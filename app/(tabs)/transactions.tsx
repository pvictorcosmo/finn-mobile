import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { getTransactions, getCategories, getInstallments } from '../../src/services/api';
import { Transaction, Category, InstallmentItem } from '../../src/types';
import TransactionItem from '../../src/components/TransactionItem';
import { colors, spacing, fontSize } from '../../src/constants/theme';
import { getCategoryIcon, getCategoryColor } from '../../src/constants/icons';

const PERIODS = [
  { key: 'today', label: 'Hoje' },
  { key: 'week', label: 'Semana' },
  { key: 'month', label: 'Mes' },
];

function formatBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

function formatDateLabel(dateStr: string): string {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Hoje';
  if (d.toDateString() === yesterday.toDateString()) return 'Ontem';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];
  return `${weekdays[d.getDay()]}, ${day}/${month}`;
}

function groupByDate(transactions: Transaction[]) {
  const groups: Record<string, { total: number; data: Transaction[] }> = {};
  for (const t of transactions) {
    const dateKey = new Date(t.date).toDateString();
    if (!groups[dateKey]) groups[dateKey] = { total: 0, data: [] };
    groups[dateKey].data.push(t);
    groups[dateKey].total += t.amount;
  }
  return Object.entries(groups).map(([, val]) => ({
    title: formatDateLabel(val.data[0].date),
    total: val.total,
    data: val.data,
  }));
}

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [installments, setInstallments] = useState<InstallmentItem[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showInstallments, setShowInstallments] = useState(false);

  const loadData = async () => {
    try {
      const [txData, catData, instData] = await Promise.all([
        getTransactions(selectedPeriod, selectedCategory),
        categories.length === 0 ? getCategories() : Promise.resolve(categories),
        getInstallments(),
      ]);
      setTransactions(txData);
      if (categories.length === 0) setCategories(catData as Category[]);
      setInstallments(instData);
    } catch (err) {
      console.error('Erro:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { loadData(); }, [selectedPeriod, selectedCategory]));
  useEffect(() => { setLoading(true); loadData(); }, [selectedPeriod, selectedCategory]);

  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  const sections = groupByDate(transactions);
  const installmentsMonthly = installments.reduce((sum, i) => sum + i.installment_amount, 0);

  return (
    <View style={styles.container}>
      {/* Total + Period */}
      <View style={styles.topBar}>
        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>Total gasto</Text>
            <Text style={styles.totalValue}>{formatBRL(total)}</Text>
          </View>
          <View style={styles.periodRow}>
            {PERIODS.map((p) => (
              <TouchableOpacity
                key={p.key}
                style={[styles.periodBtn, selectedPeriod === p.key && styles.periodBtnActive]}
                onPress={() => setSelectedPeriod(p.key)}
              >
                <Text style={[styles.periodText, selectedPeriod === p.key && styles.periodTextActive]}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Category chips - compact horizontal scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRow}
        >
          <TouchableOpacity
            style={[styles.catChip, !selectedCategory && styles.catChipActive]}
            onPress={() => setSelectedCategory(undefined)}
          >
            <Text style={[styles.catChipText, !selectedCategory && styles.catChipTextActive]}>Todas</Text>
          </TouchableOpacity>
          {categories.map((item) => {
            const active = selectedCategory === item.name;
            const cat = getCategoryColor(item.name);
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.catChip, active && { backgroundColor: cat.bg, borderColor: cat.color }]}
                onPress={() => setSelectedCategory(item.name)}
              >
                <Ionicons name={getCategoryIcon(item.name)} size={13} color={active ? cat.color : colors.textTertiary} />
                <Text style={[styles.catChipText, active && { color: cat.color, fontWeight: '600' }]}>{item.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Installments */}
      {installments.length > 0 && (
        <>
          <TouchableOpacity
            style={styles.installBanner}
            onPress={() => setShowInstallments(!showInstallments)}
            activeOpacity={0.7}
          >
            <View style={styles.installLeft}>
              <View style={styles.installIconBox}>
                <Ionicons name="card-outline" size={16} color={colors.accent} />
              </View>
              <Text style={styles.installLabel}>
                {installments.length} parcela{installments.length > 1 ? 's' : ''} ativa{installments.length > 1 ? 's' : ''}
              </Text>
            </View>
            <View style={styles.installRight}>
              <Text style={styles.installAmount}>{formatBRL(installmentsMonthly)}/mes</Text>
              <Ionicons name={showInstallments ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textTertiary} />
            </View>
          </TouchableOpacity>

          {showInstallments && (
            <View style={styles.installList}>
              {installments.map((inst) => {
                const cat = getCategoryColor(inst.category);
                return (
                  <View key={inst.id} style={styles.installItem}>
                    <View style={[styles.installCatIcon, { backgroundColor: cat.bg }]}>
                      <Ionicons name={getCategoryIcon(inst.category)} size={14} color={cat.color} />
                    </View>
                    <View style={styles.installInfo}>
                      <Text style={styles.installDesc} numberOfLines={1}>{inst.description}</Text>
                      <View style={styles.installBar}>
                        <View style={styles.installBarBg}>
                          <View style={[styles.installBarFill, { width: `${(inst.paid_installments / inst.total_installments) * 100}%` }]} />
                        </View>
                        <Text style={styles.installCount}>{inst.paid_installments}/{inst.total_installments}</Text>
                      </View>
                    </View>
                    <Text style={styles.installValue}>{formatBRL(inst.installment_amount)}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </>
      )}

      {/* Transactions */}
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <TransactionItem item={item} />}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionTotal}>{formatBRL(section.total)}</Text>
            </View>
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="receipt-outline" size={40} color={colors.border} />
              <Text style={styles.emptyText}>Sem transacoes neste periodo</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          stickySectionHeadersEnabled={false}
          ItemSeparatorComponent={() => <View style={styles.divider} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  // Top section
  topBar: {
    backgroundColor: colors.surface,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
  },
  totalLabel: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  totalValue: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.text,
    marginTop: 2,
  },
  // Period
  periodRow: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 2,
  },
  periodBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  periodBtnActive: { backgroundColor: colors.primary },
  periodText: { fontSize: fontSize.xs, fontWeight: '600', color: colors.textTertiary },
  periodTextActive: { color: '#fff' },
  // Categories - compact
  catRow: { paddingHorizontal: 20, gap: 6 },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  catChipActive: {
    backgroundColor: colors.primaryBg,
    borderColor: colors.primary,
  },
  catChipText: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  catChipTextActive: { color: colors.primary, fontWeight: '600' },
  // Installments
  installBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.accentBg,
    borderRadius: 12,
  },
  installLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  installIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  installLabel: { fontSize: fontSize.sm, fontWeight: '600', color: colors.accent },
  installRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  installAmount: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
  installList: {
    marginHorizontal: 20,
    marginTop: 6,
    backgroundColor: colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
  },
  installItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  installCatIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  installInfo: { flex: 1 },
  installDesc: { fontSize: fontSize.sm, fontWeight: '500', color: colors.text, textTransform: 'capitalize' },
  installBar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 },
  installBarBg: { flex: 1, height: 3, backgroundColor: colors.border, borderRadius: 2, overflow: 'hidden' },
  installBarFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 2 },
  installCount: { fontSize: fontSize.xs, color: colors.textTertiary },
  installValue: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text, marginLeft: 8 },
  // Sections
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 4,
  },
  sectionTitle: { fontSize: fontSize.xs, fontWeight: '600', color: colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.3 },
  sectionTotal: { fontSize: fontSize.xs, fontWeight: '600', color: colors.textSecondary },
  divider: { height: 0.5, backgroundColor: colors.border, marginLeft: 74 },
  emptyBox: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: fontSize.sm, color: colors.textTertiary, marginTop: 12 },
});
