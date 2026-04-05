import { Transaction, TransactionType } from '../types';

const categories = {
  income: ['Salary', 'Freelance', 'Investment', 'Refund', 'Gift', 'Other Income'],
  expense: [
    'Groceries',
    'Dining',
    'Transportation',
    'Entertainment',
    'Shopping',
    'Utilities',
    'Healthcare',
    'Education',
    'Travel',
    'Subscriptions',
    'Insurance',
    'Other Expense'
  ]
};

const merchants = {
  Groceries: ['Whole Foods', 'Trader Joe\'s', 'Safeway', 'Target', 'Walmart'],
  Dining: ['Starbucks', 'Chipotle', 'Olive Garden', 'Pizza Hut', 'McDonald\'s'],
  Transportation: ['Uber', 'Lyft', 'Shell Gas', 'Metro Card', 'Parking'],
  Entertainment: ['Netflix', 'Spotify', 'Movie Theater', 'Concert Venue', 'Gaming Store'],
  Shopping: ['Amazon', 'Best Buy', 'Nike', 'Macy\'s', 'Apple Store'],
  Utilities: ['Electric Company', 'Gas Company', 'Water Company', 'Internet Provider', 'Phone Company'],
  Healthcare: ['CVS Pharmacy', 'Doctor\'s Office', 'Dentist', 'Health Insurance', 'Gym Membership'],
  Education: ['University', 'Online Course', 'Books', 'Tutoring', 'Certification'],
  Travel: ['Airline', 'Hotel', 'Airbnb', 'Car Rental', 'Travel Agency'],
  Subscriptions: ['Netflix', 'Spotify', 'Adobe', 'Microsoft 365', 'Amazon Prime'],
  Insurance: ['Health Insurance', 'Car Insurance', 'Home Insurance', 'Life Insurance'],
};

function getRandomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generateRandomAmount(type: TransactionType, category: string): number {
  if (type === 'income') {
    if (category === 'Salary') return Math.floor(Math.random() * 3000) + 3000;
    if (category === 'Freelance') return Math.floor(Math.random() * 1500) + 500;
    if (category === 'Investment') return Math.floor(Math.random() * 500) + 100;
    return Math.floor(Math.random() * 300) + 50;
  } else {
    // Expenses
    if (category === 'Groceries') return Math.floor(Math.random() * 150) + 30;
    if (category === 'Dining') return Math.floor(Math.random() * 60) + 10;
    if (category === 'Transportation') return Math.floor(Math.random() * 80) + 10;
    if (category === 'Entertainment') return Math.floor(Math.random() * 100) + 15;
    if (category === 'Shopping') return Math.floor(Math.random() * 200) + 30;
    if (category === 'Utilities') return Math.floor(Math.random() * 150) + 50;
    if (category === 'Healthcare') return Math.floor(Math.random() * 300) + 50;
    if (category === 'Education') return Math.floor(Math.random() * 500) + 100;
    if (category === 'Travel') return Math.floor(Math.random() * 800) + 200;
    if (category === 'Subscriptions') return Math.floor(Math.random() * 30) + 10;
    if (category === 'Insurance') return Math.floor(Math.random() * 300) + 100;
    return Math.floor(Math.random() * 100) + 20;
  }
}

function generateRandomDate(daysAgo: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60), 0, 0);
  return date;
}

export function generateMockTransactions(count: number = 150): Transaction[] {
  const transactions: Transaction[] = [];

  for (let i = 0; i < count; i++) {
    // 70% expenses, 30% income
    const type: TransactionType = Math.random() > 0.3 ? 'expense' : 'income';
    const category = getRandomItem(categories[type]);
    const amount = generateRandomAmount(type, category);
    const daysAgo = Math.floor(Math.random() * 365); // Past year
    const date = generateRandomDate(daysAgo);

    let merchant = '';
    if (type === 'expense' && category in merchants) {
      merchant = getRandomItem(merchants[category as keyof typeof merchants]);
    }

    const descriptions = {
      income: `${category} payment`,
      expense: `${merchant || category} purchase`
    };

    transactions.push({
      id: `txn_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 9)}`,
      date,
      amount,
      category,
      type,
      description: descriptions[type],
      merchant: merchant || undefined
    });
  }

  // Sort by date (most recent first)
  return transactions.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export const defaultTransactions = generateMockTransactions(150);
