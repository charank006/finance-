import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, UserRole, FilterOptions } from '../types';
import { defaultTransactions } from '../utils/mockData';

interface AppContextType {
  transactions: Transaction[];
  role: UserRole;
  filters: FilterOptions;
  darkMode: boolean;
  setRole: (role: UserRole) => void;
  setFilters: (filters: Partial<FilterOptions>) => void;
  toggleDarkMode: () => void;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  resetFilters: () => void;
}

const defaultFilters: FilterOptions = {
  searchQuery: '',
  type: 'all',
  category: 'all',
  dateRange: 'all',
  sortBy: 'date',
  sortOrder: 'desc'
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  // Initialize state from localStorage or defaults
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('finance-transactions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Convert date strings back to Date objects
        return parsed.map((t: any) => ({
          ...t,
          date: new Date(t.date)
        }));
      } catch (e) {
        return defaultTransactions;
      }
    }
    return defaultTransactions;
  });

  const [role, setRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem('finance-role');
    return (saved as UserRole) || 'admin';
  });

  const [filters, setFiltersState] = useState<FilterOptions>(defaultFilters);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('finance-darkmode');
    return saved === 'true';
  });

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('finance-transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('finance-role', role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem('finance-darkmode', darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const setFilters = (newFilters: Partial<FilterOptions>) => {
    setFiltersState(prev => ({ ...prev, ...newFilters }));
  };

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    setTransactions(prev =>
      prev.map(t => (t.id === id ? { ...t, ...updates } : t))
    );
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const resetFilters = () => {
    setFiltersState(defaultFilters);
  };

  return (
    <AppContext.Provider
      value={{
        transactions,
        role,
        filters,
        darkMode,
        setRole,
        setFilters,
        toggleDarkMode,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        resetFilters
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
