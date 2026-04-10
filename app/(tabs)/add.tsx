import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategories, sendMessage } from '../../src/services/api';
import { Category } from '../../src/types';
import { colors, spacing, fontSize } from '../../src/constants/theme';
import { getCategoryIcon, getCategoryColor } from '../../src/constants/icons';

export default function AddExpenseScreen() {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState('');

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!amount || !selectedCategory) {
      Alert.alert('Erro', 'Preencha o valor e selecione uma categoria');
      return;
    }
    const value = parseFloat(amount.replace(',', '.'));
    if (isNaN(value) || value <= 0) {
      Alert.alert('Erro', 'Valor invalido');
      return;
    }
    setLoading(true);
    setResponse('');
    try {
      const desc = description || selectedCategory;
      const text = `gastei ${value} reais de ${desc} em ${selectedCategory}`;
      const result = await sendMessage(text);
      setResponse(result.response);
      setAmount('');
      setDescription('');
    } catch {
      Alert.alert('Erro', 'Nao foi possivel registrar o gasto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.label}>Valor</Text>
        <View style={styles.amountRow}>
          <Text style={styles.currency}>R$</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0,00"
            placeholderTextColor={colors.textTertiary}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        <Text style={styles.label}>Descricao</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: mercado, uber, farmacia"
          placeholderTextColor={colors.textTertiary}
          value={description}
          onChangeText={setDescription}
        />

        <Text style={styles.label}>Categoria</Text>
        <View style={styles.catGrid}>
          {categories.map((cat) => {
            const active = selectedCategory === cat.name;
            const cc = getCategoryColor(cat.name);
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catBtn, active && { borderColor: cc.color, backgroundColor: cc.bg }]}
                onPress={() => setSelectedCategory(cat.name)}
              >
                <View style={[styles.catIcon, { backgroundColor: active ? colors.surface : cc.bg }]}>
                  <Ionicons name={getCategoryIcon(cat.name)} size={20} color={cc.color} />
                </View>
                <Text style={[styles.catName, active && { color: cc.color, fontWeight: '600' }]}>{cat.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.submitText}>Registrar</Text>
          )}
        </TouchableOpacity>

        {response ? (
          <View style={styles.responseBox}>
            <Ionicons name="checkmark-circle-outline" size={18} color={colors.success} />
            <Text style={styles.responseText}>{response}</Text>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingBottom: 60 },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 24,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: colors.border,
    paddingHorizontal: 18,
  },
  currency: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textTertiary,
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    paddingVertical: 16,
    letterSpacing: -0.5,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 0.5,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: fontSize.md,
    color: colors.text,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  catBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 88,
  },
  catBtnActive: {
    borderColor: colors.primary,
  },
  catIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  catIconActive: {
    backgroundColor: '#F3F4F6',
  },
  catName: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textTransform: 'capitalize',
    fontWeight: '500',
  },
  catNameActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 32,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitText: {
    color: '#fff',
    fontSize: fontSize.md,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  responseBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  responseText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
