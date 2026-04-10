export interface Category {
  id: number;
  name: string;
  emoji: string;
  budget: number | null;
  goal_group: string;
}

export interface Transaction {
  id: number;
  amount: number;
  description: string;
  category: string;
  emoji: string;
  date: string;
}

export interface MessageResponse {
  intent: string;
  response: string;
}

export interface SummaryResponse {
  summary: string;
}

export interface SalaryResponse {
  amount: number;
}

export interface GoalItem {
  id: number;
  group_name: string;
  label: string;
  emoji: string;
  percentage: number;
  amount: number;
}

export interface GoalsResponse {
  salary: number;
  goals: GoalItem[];
}

export interface GoalStatusCategory {
  id: number;
  name: string;
  emoji: string;
}

export interface GoalStatusItem {
  group_name: string;
  label: string;
  emoji: string;
  percentage: number;
  goal_amount: number;
  spent: number;
  remaining: number;
  percentage_used: number;
  categories: GoalStatusCategory[];
}

export interface GoalsStatusResponse {
  salary: number;
  month_total_spent: number;
  goals: GoalStatusItem[];
}

export interface InstallmentItem {
  id: number;
  description: string;
  category: string;
  emoji: string;
  total_amount: number;
  installment_amount: number;
  total_installments: number;
  paid_installments: number;
  remaining_installments: number;
  remaining_amount: number;
  active: boolean;
}
