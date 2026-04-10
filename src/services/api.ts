import {
  Category,
  Transaction,
  MessageResponse,
  SummaryResponse,
  SalaryResponse,
  GoalsResponse,
  GoalsStatusResponse,
  InstallmentItem,
} from '../types';

const API_URL = 'http://10.0.0.103:3000'; // IP local da máquina

let baseUrl = API_URL;

export function setApiUrl(url: string) {
  baseUrl = url.replace(/\/+$/, '');
}

export function getApiUrl() {
  return baseUrl;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

export async function getCategories(): Promise<Category[]> {
  return request('/categories');
}

export async function getTransactions(
  period: string = 'month',
  category?: string,
  limit: number = 50
): Promise<Transaction[]> {
  const params = new URLSearchParams({ period, limit: String(limit) });
  if (category) params.set('category', category);
  return request(`/transactions?${params}`);
}

export async function sendMessage(text: string): Promise<MessageResponse> {
  return request('/message', {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}

export async function getSummary(): Promise<SummaryResponse> {
  return request('/summary');
}

export async function healthCheck(): Promise<boolean> {
  try {
    await request('/health');
    return true;
  } catch {
    return false;
  }
}

// --- Salary & Goals ---

export async function getSalary(): Promise<SalaryResponse> {
  return request('/salary');
}

export async function setSalary(amount: number): Promise<SalaryResponse> {
  return request('/salary', {
    method: 'PUT',
    body: JSON.stringify({ amount }),
  });
}

export async function getGoals(): Promise<GoalsResponse> {
  return request('/goals');
}

export async function updateGoals(
  goals: { group_name: string; percentage: number }[]
): Promise<GoalsResponse> {
  return request('/goals', {
    method: 'PUT',
    body: JSON.stringify({ goals }),
  });
}

export async function getGoalsStatus(): Promise<GoalsStatusResponse> {
  return request('/goals/status');
}

// --- Installments ---

export async function getInstallments(activeOnly: boolean = true): Promise<InstallmentItem[]> {
  const params = new URLSearchParams({ active_only: String(activeOnly) });
  return request(`/installments?${params}`);
}
