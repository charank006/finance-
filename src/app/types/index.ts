export type TransactionType = 'income' | 'expense';
export type UserRole = 'admin' | 'viewer';

export interface Transaction {
  id: string;
  date: Date;
  amount: number;
  category: string;
  type: TransactionType;
  description: string;
  merchant?: string;
}

export interface CategoryData {
  name: string;
  value: number;
  color: string;
}

export interface TrendData {
  date: string;
  balance: number;
  income: number;
  expenses: number;
}

export interface FilterOptions {
  searchQuery: string;
  type: TransactionType | 'all';
  category: string;
  dateRange: 'all' | '7days' | '30days' | '90days' | 'year';
  sortBy: 'date' | 'amount' | 'category';
  sortOrder: 'asc' | 'desc';
}
