import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Transaction } from '../types';
import { colors, fontSize } from '../constants/theme';
import { getCategoryIcon, getCategoryColor } from '../constants/icons';

function formatBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function TransactionItem({ item }: { item: Transaction }) {
  const cat = getCategoryColor(item.category);

  return (
    <View style={styles.container}>
      <View style={[styles.iconBox, { backgroundColor: cat.bg }]}>
        <Ionicons name={getCategoryIcon(item.category)} size={18} color={cat.color} />
      </View>
      <View style={styles.info}>
        <Text style={styles.description} numberOfLines={1}>{item.description}</Text>
        <Text style={styles.meta}>{item.category} {formatTime(item.date)}</Text>
      </View>
      <Text style={styles.amount}>- {formatBRL(item.amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  info: { flex: 1 },
  description: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.text,
    textTransform: 'capitalize',
  },
  meta: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  amount: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
});
