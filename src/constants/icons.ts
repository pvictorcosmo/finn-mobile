import { colors } from './theme';

const CATEGORY_MAP: Record<string, { icon: string; color: string; bg: string }> = {
  'alimentacao': { icon: 'restaurant-outline', color: colors.orange, bg: colors.orangeBg },
  'alimentação': { icon: 'restaurant-outline', color: colors.orange, bg: colors.orangeBg },
  'transporte': { icon: 'car-outline', color: colors.accent, bg: colors.accentBg },
  'lazer': { icon: 'game-controller-outline', color: colors.primary, bg: colors.primaryBg },
  'saude': { icon: 'medkit-outline', color: colors.danger, bg: colors.dangerBg },
  'saúde': { icon: 'medkit-outline', color: colors.danger, bg: colors.dangerBg },
  'educacao': { icon: 'school-outline', color: colors.teal, bg: colors.tealBg },
  'educação': { icon: 'school-outline', color: colors.teal, bg: colors.tealBg },
  'moradia': { icon: 'home-outline', color: colors.warning, bg: colors.warningBg },
  'assinaturas': { icon: 'phone-portrait-outline', color: colors.pink, bg: colors.pinkBg },
  'outros': { icon: 'ellipsis-horizontal-outline', color: colors.textSecondary, bg: colors.border },
};

const DEFAULT_CAT = { icon: 'pricetag-outline', color: colors.textSecondary, bg: colors.border };

const GOAL_MAP: Record<string, { icon: string; color: string; bg: string }> = {
  'essenciais': { icon: 'shield-checkmark-outline', color: colors.accent, bg: colors.accentBg },
  'desejos': { icon: 'heart-outline', color: colors.pink, bg: colors.pinkBg },
  'poupanca': { icon: 'trending-up-outline', color: colors.success, bg: colors.successBg },
};

const DEFAULT_GOAL = { icon: 'flag-outline', color: colors.textSecondary, bg: colors.border };

export function getCategoryIcon(name: string): any {
  return (CATEGORY_MAP[name.toLowerCase()] || DEFAULT_CAT).icon;
}

export function getCategoryColor(name: string) {
  return CATEGORY_MAP[name.toLowerCase()] || DEFAULT_CAT;
}

export function getGoalGroupIcon(name: string): any {
  return (GOAL_MAP[name.toLowerCase()] || DEFAULT_GOAL).icon;
}

export function getGoalGroupColor(name: string) {
  return GOAL_MAP[name.toLowerCase()] || DEFAULT_GOAL;
}
