import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui/card';
import { TrendingUp, TrendingDown, AlertCircle, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'motion/react';
import { Badge } from '../components/ui/badge';

export function Insights() {
  const { transactions } = useApp();

  const insights = useMemo(() => {
    if (transactions.length === 0) {
      return {
        highestCategory: null,
        lowestCategory: null,
        averageTransaction: 0,
        monthlyComparison: [],
        categoryTrends: [],
        savingsRate: 0,
        topExpenseDay: null,
      };
    }

    // Highest spending category
    const categoryTotals: { [key: string]: number } = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      });

    const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    const highestCategory = sortedCategories[0] ? { name: sortedCategories[0][0], amount: sortedCategories[0][1] } : null;
    const lowestCategory = sortedCategories[sortedCategories.length - 1]
      ? { name: sortedCategories[sortedCategories.length - 1][0], amount: sortedCategories[sortedCategories.length - 1][1] }
      : null;

    // Average transaction
    const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
    const averageTransaction = totalAmount / transactions.length;

    // Monthly comparison (last 3 months)
    const monthlyData = [];
    for (let i = 2; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

      const monthTransactions = transactions.filter(
        t => t.date >= monthStart && t.date <= monthEnd
      );

      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      monthlyData.push({
        month: date.toLocaleDateString('en-US', { month: 'short' }),
        income,
        expenses,
        net: income - expenses,
      });
    }

    // Category trends (top 6)
    const categoryTrends = sortedCategories.slice(0, 6).map(([category, amount]) => ({
      category,
      amount,
    }));

    // Savings rate
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

    // Top expense day
    const dayTotals: { [key: string]: number } = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const day = t.date.toLocaleDateString('en-US', { weekday: 'long' });
        dayTotals[day] = (dayTotals[day] || 0) + t.amount;
      });
    const topDay = Object.entries(dayTotals).sort((a, b) => b[1] - a[1])[0];
    const topExpenseDay = topDay ? { day: topDay[0], amount: topDay[1] } : null;

    return {
      highestCategory,
      lowestCategory,
      averageTransaction,
      monthlyComparison: monthlyData,
      categoryTrends,
      savingsRate,
      topExpenseDay,
    };
  }, [transactions]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold">Insights</h1>
        <p className="text-muted-foreground mt-1">
          Discover patterns and trends in your spending
        </p>
      </div>

      {/* Key Insights */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      >
        {/* Highest Spending Category */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="size-5 text-red-600" />
                  <p className="text-sm text-muted-foreground">Top Expense</p>
                </div>
                {insights.highestCategory ? (
                  <>
                    <p className="text-xl font-semibold">{insights.highestCategory.name}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      ${insights.highestCategory.amount.toLocaleString()}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">No data</p>
                )}
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Savings Rate */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="size-5 text-green-600" />
                  <p className="text-sm text-muted-foreground">Savings Rate</p>
                </div>
                <p className="text-xl font-semibold">
                  {insights.savingsRate.toFixed(1)}%
                </p>
                <Badge
                  variant="secondary"
                  className={
                    insights.savingsRate > 20
                      ? 'bg-green-500/10 text-green-700 dark:text-green-400 mt-2'
                      : insights.savingsRate > 0
                      ? 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 mt-2'
                      : 'bg-red-500/10 text-red-700 dark:text-red-400 mt-2'
                  }
                >
                  {insights.savingsRate > 20
                    ? 'Excellent'
                    : insights.savingsRate > 0
                    ? 'Good'
                    : 'Needs attention'}
                </Badge>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Average Transaction */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="size-5 text-blue-600" />
                  <p className="text-sm text-muted-foreground">Avg Transaction</p>
                </div>
                <p className="text-xl font-semibold">
                  ${insights.averageTransaction.toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Across all transactions
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Top Expense Day */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingDown className="size-5 text-orange-600" />
                  <p className="text-sm text-muted-foreground">Peak Spending Day</p>
                </div>
                {insights.topExpenseDay ? (
                  <>
                    <p className="text-xl font-semibold">{insights.topExpenseDay.day}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      ${insights.topExpenseDay.amount.toLocaleString()} total
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">No data</p>
                )}
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>

      {/* Monthly Comparison */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Monthly Comparison (Last 3 Months)</h3>
          {insights.monthlyComparison.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={insights.monthlyComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="month"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => `$${value.toLocaleString()}`}
                />
                <Legend />
                <Bar dataKey="income" fill="hsl(var(--chart-2))" name="Income" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expenses" fill="hsl(var(--chart-5))" name="Expenses" radius={[8, 8, 0, 0]} />
                <Bar dataKey="net" fill="hsl(var(--chart-1))" name="Net" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No data available
            </div>
          )}
        </Card>
      </motion.div>

      {/* Category Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Top Spending Categories</h3>
          <div className="space-y-4">
            {insights.categoryTrends.length > 0 ? (
              insights.categoryTrends.map((cat, index) => {
                const maxAmount = insights.categoryTrends[0].amount;
                const percentage = (cat.amount / maxAmount) * 100;

                return (
                  <motion.div
                    key={cat.category}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{cat.category}</span>
                      <span className="text-sm text-muted-foreground">
                        ${cat.amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ delay: 0.6 + index * 0.1, duration: 0.5 }}
                      />
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <p className="text-center text-muted-foreground py-8">No expense data available</p>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <Card className="p-6 bg-blue-500/5 border-blue-500/20">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <AlertCircle className="size-5 text-blue-600" />
            Financial Insights
          </h3>
          <ul className="space-y-2 text-sm">
            {insights.savingsRate < 10 && (
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>
                  Your savings rate is below 10%. Consider reducing expenses in your top spending
                  categories to improve your financial health.
                </span>
              </li>
            )}
            {insights.highestCategory && insights.highestCategory.amount > 2000 && (
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>
                  You're spending ${insights.highestCategory.amount.toLocaleString()} on{' '}
                  {insights.highestCategory.name}. Review this category for potential savings.
                </span>
              </li>
            )}
            {insights.savingsRate > 20 && (
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>
                  Great job! Your savings rate of {insights.savingsRate.toFixed(1)}% is excellent.
                  Keep up the good work!
                </span>
              </li>
            )}
            {insights.monthlyComparison.length > 0 && (
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>
                  Track your monthly trends to identify patterns and optimize your budget for
                  better financial outcomes.
                </span>
              </li>
            )}
          </ul>
        </Card>
      </motion.div>
    </div>
  );
}
