import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getGoalsStatus, getSalary, setSalary, updateGoals } from '../../src/services/api';
import { GoalStatusItem } from '../../src/types';
import { colors, spacing, fontSize } from '../../src/constants/theme';
import { getGoalGroupIcon, getGoalGroupColor } from '../../src/constants/icons';

function formatBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

export default function GoalsScreen() {
  const [salary, setSalaryState] = useState(0);
  const [goals, setGoals] = useState<GoalStatusItem[]>([]);
  const [monthTotalSpent, setMonthTotalSpent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [salaryModalVisible, setSalaryModalVisible] = useState(false);
  const [salaryInput, setSalaryInput] = useState('');
  const [goalsModalVisible, setGoalsModalVisible] = useState(false);
  const [editGoals, setEditGoals] = useState<{ group_name: string; label: string; percentage: string }[]>([]);

  const loadData = async () => {
    try {
      const [salaryData, statusData] = await Promise.all([getSalary(), getGoalsStatus()]);
      setSalaryState(salaryData.amount);
      setGoals(statusData.goals);
      setMonthTotalSpent(statusData.month_total_spent);
    } catch (err) {
      console.error('Erro:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));

  const handleSaveSalary = async () => {
    const value = parseFloat(salaryInput.replace(',', '.'));
    if (isNaN(value) || value <= 0) { Alert.alert('Erro', 'Digite um valor valido'); return; }
    try {
      await setSalary(value);
      setSalaryModalVisible(false);
      setSalaryInput('');
      loadData();
    } catch { Alert.alert('Erro', 'Falha ao salvar'); }
  };

  const handleSaveGoals = async () => {
    const parsed = editGoals.map((g) => ({ group_name: g.group_name, percentage: parseFloat(g.percentage.replace(',', '.')) }));
    const total = parsed.reduce((sum, g) => sum + g.percentage, 0);
    if (Math.abs(total - 100) > 0.5) { Alert.alert('Erro', `Total: ${total.toFixed(0)}%. Deve ser 100%.`); return; }
    try {
      await updateGoals(parsed);
      setGoalsModalVisible(false);
      loadData();
    } catch { Alert.alert('Erro', 'Falha ao salvar'); }
  };

  const getColor = (pct: number) => {
    if (pct >= 100) return colors.danger;
    if (pct >= 80) return colors.warning;
    return colors.success;
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.textTertiary} /></View>;
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={colors.textTertiary} />}
    >
      {/* Salary header */}
      <View style={styles.salaryCard}>
        <View style={styles.salaryRow}>
          <View>
            <Text style={styles.salaryLabel}>Salario mensal</Text>
            <Text style={styles.salaryValue}>{salary > 0 ? formatBRL(salary) : 'Nao definido'}</Text>
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => { setSalaryInput(salary > 0 ? String(salary) : ''); setSalaryModalVisible(true); }}
          >
            <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
        {salary > 0 && (
          <View style={styles.salaryMeta}>
            <Text style={styles.salaryMetaText}>
              Utilizado: {formatBRL(monthTotalSpent)} ({salary > 0 ? ((monthTotalSpent / salary) * 100).toFixed(0) : 0}%)
            </Text>
          </View>
        )}
      </View>

      {/* Adjust button */}
      {salary > 0 && (
        <TouchableOpacity
          style={styles.adjustBtn}
          onPress={() => {
            setEditGoals(goals.map((g) => ({ group_name: g.group_name, label: g.label, percentage: String(g.percentage) })));
            setGoalsModalVisible(true);
          }}
        >
          <Ionicons name="options-outline" size={18} color={colors.textSecondary} />
          <Text style={styles.adjustText}>Ajustar percentuais</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
        </TouchableOpacity>
      )}

      {salary === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="wallet-outline" size={48} color={colors.textTertiary} />
          <Text style={styles.emptyTitle}>Defina seu salario</Text>
          <Text style={styles.emptyText}>
            Toque no botao acima para comecar a acompanhar suas metas.
          </Text>
        </View>
      )}

      {/* Goal cards */}
      {salary > 0 && goals.map((goal) => {
        const gc = getGoalGroupColor(goal.group_name);
        return (
        <View key={goal.group_name} style={styles.goalCard}>
          <View style={styles.goalRow}>
            <View style={[styles.goalIcon, { backgroundColor: gc.bg }]}>
              <Ionicons name={getGoalGroupIcon(goal.group_name)} size={20} color={gc.color} />
            </View>
            <View style={styles.goalInfo}>
              <Text style={styles.goalLabel}>{goal.label}</Text>
              <Text style={styles.goalMeta}>{goal.percentage}% do salario</Text>
            </View>
            <Text style={[styles.goalPct, { color: getColor(goal.percentage_used) }]}>
              {goal.percentage_used.toFixed(0)}%
            </Text>
          </View>

          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${Math.min(goal.percentage_used, 100)}%`, backgroundColor: getColor(goal.percentage_used) }]} />
          </View>

          <View style={styles.goalAmounts}>
            <Text style={styles.goalAmountText}>{formatBRL(goal.spent)} de {formatBRL(goal.goal_amount)}</Text>
            {goal.remaining > 0 ? (
              <Text style={styles.goalRemaining}>Restam {formatBRL(goal.remaining)}</Text>
            ) : (
              <Text style={[styles.goalRemaining, { color: colors.danger }]}>Excedido {formatBRL(Math.abs(goal.remaining))}</Text>
            )}
          </View>

          {goal.categories.length > 0 && (
            <View style={styles.goalCats}>
              {goal.categories.map((cat) => (
                <Text key={cat.id} style={styles.goalCatText}>{cat.name}</Text>
              ))}
            </View>
          )}
        </View>
        );
      })}

      <View style={{ height: 40 }} />

      {/* Salary modal */}
      <Modal visible={salaryModalVisible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Salario mensal</Text>
            <View style={styles.modalInputRow}>
              <Text style={styles.modalCurrency}>R$</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="0"
                placeholderTextColor={colors.textTertiary}
                keyboardType="numeric"
                value={salaryInput}
                onChangeText={setSalaryInput}
                autoFocus
              />
            </View>
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalBtnSecondary} onPress={() => setSalaryModalVisible(false)}>
                <Text style={styles.modalBtnSecondaryText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnPrimary} onPress={handleSaveSalary}>
                <Text style={styles.modalBtnPrimaryText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Goals modal */}
      <Modal visible={goalsModalVisible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Ajustar metas</Text>
            <Text style={styles.modalSub}>Os percentuais devem somar 100%</Text>
            {editGoals.map((g, i) => (
              <View key={g.group_name} style={styles.editRow}>
                <Text style={styles.editLabel}>{g.label}</Text>
                <View style={styles.editInputRow}>
                  <TextInput
                    style={styles.editInput}
                    keyboardType="numeric"
                    value={g.percentage}
                    onChangeText={(text) => {
                      const updated = [...editGoals];
                      updated[i] = { ...updated[i], percentage: text };
                      setEditGoals(updated);
                    }}
                  />
                  <Text style={styles.editPct}>%</Text>
                </View>
              </View>
            ))}
            <Text style={styles.editTotal}>
              Total: {editGoals.reduce((sum, g) => sum + (parseFloat(g.percentage.replace(',', '.')) || 0), 0).toFixed(0)}%
            </Text>
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalBtnSecondary} onPress={() => setGoalsModalVisible(false)}>
                <Text style={styles.modalBtnSecondaryText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnPrimary} onPress={handleSaveGoals}>
                <Text style={styles.modalBtnPrimaryText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  // Salary
  salaryCard: {
    margin: 20,
    padding: 20,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  salaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  salaryLabel: { fontSize: fontSize.xs, color: colors.textTertiary, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5 },
  salaryValue: { fontSize: fontSize.xxl, fontWeight: '700', color: colors.text, marginTop: 4, letterSpacing: -0.5 },
  editBtn: { width: 38, height: 38, borderRadius: 10, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
  salaryMeta: { marginTop: 14, paddingTop: 14, borderTopWidth: 0.5, borderTopColor: colors.border },
  salaryMetaText: { fontSize: fontSize.sm, color: colors.textSecondary },
  // Adjust
  adjustBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: colors.border,
    gap: 10,
  },
  adjustText: { flex: 1, fontSize: fontSize.sm, color: colors.text, fontWeight: '500' },
  // Empty
  emptyState: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 40 },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, marginTop: 16 },
  emptyText: { fontSize: fontSize.sm, color: colors.textTertiary, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  // Goal cards
  goalCard: {
    marginHorizontal: 20,
    marginTop: 14,
    padding: 18,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  goalRow: { flexDirection: 'row', alignItems: 'center' },
  goalIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  goalInfo: { flex: 1 },
  goalLabel: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  goalMeta: { fontSize: fontSize.xs, color: colors.textTertiary, marginTop: 2 },
  goalPct: { fontSize: fontSize.lg, fontWeight: '700' },
  progressBg: { height: 4, backgroundColor: colors.border, borderRadius: 2, marginTop: 16, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  goalAmounts: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  goalAmountText: { fontSize: fontSize.xs, color: colors.textTertiary },
  goalRemaining: { fontSize: fontSize.xs, color: colors.success, fontWeight: '500' },
  goalCats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, paddingTop: 14, borderTopWidth: 0.5, borderTopColor: colors.border },
  goalCatText: { fontSize: fontSize.xs, color: colors.textTertiary, textTransform: 'capitalize' },
  // Modal
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text },
  modalSub: { fontSize: fontSize.sm, color: colors.textTertiary, marginTop: 4, marginBottom: 16 },
  modalInputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background, borderRadius: 12, paddingHorizontal: 16, marginTop: 16 },
  modalCurrency: { fontSize: fontSize.lg, fontWeight: '600', color: colors.textTertiary, marginRight: 6 },
  modalInput: { flex: 1, fontSize: 24, fontWeight: '700', color: colors.text, paddingVertical: 14 },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 24 },
  modalBtnSecondary: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', backgroundColor: colors.background },
  modalBtnSecondaryText: { fontSize: fontSize.md, color: colors.textSecondary, fontWeight: '500' },
  modalBtnPrimary: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', backgroundColor: colors.primary },
  modalBtnPrimaryText: { fontSize: fontSize.md, color: '#fff', fontWeight: '600' },
  editRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: colors.border },
  editLabel: { fontSize: fontSize.md, color: colors.text, flex: 1 },
  editInputRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  editInput: { backgroundColor: colors.background, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, fontSize: fontSize.lg, fontWeight: '600', color: colors.text, width: 70, textAlign: 'center' },
  editPct: { fontSize: fontSize.md, color: colors.textTertiary },
  editTotal: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, textAlign: 'center', marginTop: 14 },
});
