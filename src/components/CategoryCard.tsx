import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Category } from '../types';
import { colors, spacing, fontSize } from '../constants/theme';
import { getCategoryIcon } from '../constants/icons';

function formatBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

export default function CategoryCard({ item }: { item: Category }) {
  return (
    <View style={styles.container}>
      <View style={styles.iconBox}>
        <Ionicons name={getCategoryIcon(item.name)} size={20} color={colors.textSecondary} />
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        {item.budget ? (
          <Text style={styles.budget}>Limite: {formatBRL(item.budget)}</Text>
        ) : (
          <Text style={styles.noBudget}>Sem limite</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.text,
    textTransform: 'capitalize',
  },
  budget: {
    fontSize: fontSize.xs,
    color: colors.success,
    marginTop: 2,
  },
  noBudget: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginTop: 2,
  },
});
