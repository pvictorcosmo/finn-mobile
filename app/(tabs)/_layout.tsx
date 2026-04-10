import { View, Text, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontSize } from '../../src/constants/theme';

function HeaderTitle({ icon, label, color }: { icon: any; label: string; color: string }) {
  return (
    <View style={styles.headerRow}>
      <View style={[styles.headerIcon, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={styles.headerText}>{label}</Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
          height: 72,
          paddingBottom: 14,
          paddingTop: 10,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: colors.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 0,
        },
        headerShadowVisible: false,
        headerTintColor: colors.text,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Assistente',
          headerTitle: () => <HeaderTitle icon="sparkles" label="Assistente" color={colors.primary} />,
          tabBarIcon: ({ color }) => <Ionicons name="chatbubble-outline" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="home"
        options={{
          title: 'Resumo',
          headerTitle: () => <HeaderTitle icon="pie-chart-outline" label="Resumo" color={colors.accent} />,
          tabBarIcon: ({ color }) => <Ionicons name="pie-chart-outline" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Extrato',
          headerTitle: () => <HeaderTitle icon="swap-vertical-outline" label="Extrato" color={colors.teal} />,
          tabBarIcon: ({ color }) => <Ionicons name="swap-vertical-outline" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Registrar',
          headerTitle: () => <HeaderTitle icon="add-circle-outline" label="Registrar gasto" color={colors.orange} />,
          tabBarIcon: ({ color }) => <Ionicons name="add-circle-outline" size={22} color={color} />,
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: 'Metas',
          headerTitle: () => <HeaderTitle icon="flag-outline" label="Metas" color={colors.pink} />,
          tabBarIcon: ({ color }) => <Ionicons name="flag-outline" size={22} color={color} />,
        }}
      />
      <Tabs.Screen name="categories" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.3,
  },
});
