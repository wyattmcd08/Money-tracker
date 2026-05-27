'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ChevronRight,
  Bell,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import {
  formatCurrency,
  getMonthTransactions,
  getTotalExpenses,
  getTotalIncome,
  getSpendingByCategory,
  getDaysUntil,
  getFinancialScore,
  getCategoryIcon,
  getCategoryName,
  getCategoryColor,
} from '@/lib/utils';
import { CATEGORIES } from '@/lib/constants';
import AnimatedNumber from '@/components/AnimatedNumber';
import SpendingRing from '@/components/SpendingRing';
import AddTransactionModal from '@/components/AddTransactionModal';
import FloatingActionButton from '@/components/FloatingActionButton';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { format, parseISO, subDays } from 'date-fns';

function InsightCard({ text, icon }: { text: string; icon: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-3 px-4 py-3 rounded-2xl"
      style={{
        background: 'rgba(124, 92, 252, 0.1)',
        border: '1px solid rgba(124, 92, 252, 0.2)',
      }}
    >
      <span className="text-2xl">{icon}</span>
      <p className="text-sm text-white/80 leading-tight">{text}</p>
    </motion.div>
  );
}

function QuickStatCard({
  label,
  value,
  icon,
  color,
  trend,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  trend?: number;
}) {
  return (
    <motion.div
      whileTap={{ scale: 0.97 }}
      className="flex-1 p-4 rounded-2xl"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="p-2 rounded-xl" style={{ background: `${color}20` }}>
          <div style={{ color }}>{icon}</div>
        </div>
        {trend !== undefined && (
          <span
            className="text-xs font-medium"
            style={{ color: trend >= 0 ? '#30C981' : '#FF6B6B' }}
          >
            {trend >= 0 ? '+' : ''}
            {trend.toFixed(0)}%
          </span>
        )}
      </div>
      <p className="text-xs text-white/40 mt-2 mb-1">{label}</p>
      <p className="text-lg font-bold text-white">{formatCurrency(value)}</p>
    </motion.div>
  );
}

export default function Dashboard() {
  const { state } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const monthTxns = getMonthTransactions(state.transactions);
  const totalIncome = getTotalIncome(monthTxns);
  const totalExpenses = getTotalExpenses(monthTxns);
  const netBalance = totalIncome - totalExpenses;
  const spendingByCategory = getSpendingByCategory(monthTxns);
  const budgetUsed = totalExpenses / (state.monthlyIncome || 1);
  const score = getFinancialScore(totalIncome, totalExpenses, 0.2);

  // Top categories
  const topCategories = Object.entries(spendingByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4);

  // Last 7 days spending chart data
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayTotal = state.transactions
      .filter((t) => t.type === 'expense' && t.date.startsWith(dateStr))
      .reduce((sum, t) => sum + t.amount, 0);
    return { day: format(date, 'EEE'), amount: dayTotal };
  });

  // Recent transactions
  const recentTxns = [...state.transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Upcoming subscriptions
  const upcomingSubs = state.subscriptions
    .filter((s) => s.active)
    .map((s) => ({ ...s, daysUntil: getDaysUntil(s.dueDay) }))
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, 3);

  // Insights
  const insights: { text: string; icon: string }[] = [];
  if (totalExpenses > state.monthlyIncome * 0.8) {
    insights.push({
      text: `You've spent ${Math.round(budgetUsed * 100)}% of your monthly income — slow down!`,
      icon: '⚠️',
    });
  }
  if (spendingByCategory['food'] > 300) {
    insights.push({
      text: `Food spending is ${formatCurrency(spendingByCategory['food'])} this month — above average.`,
      icon: '🍕',
    });
  }
  insights.push({
    text: `You're on track to save ${formatCurrency(netBalance)} this month.`,
    icon: '🎯',
  });

  return (
    <div className="min-h-screen" style={{ background: '#0A0A12' }}>
      {/* Premium Header */}
      <div
        className="relative px-5 pt-14 pb-8 overflow-hidden"
        style={{
          background: 'linear-gradient(160deg, #0F0A22 0%, #110F2E 40%, #0A0A12 100%)',
        }}
      >
        {/* Decorative blobs */}
        <div
          className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #7C5CFC, transparent)',
            transform: 'translate(30%, -30%)',
          }}
        />
        <div
          className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10 blur-3xl pointer-events-none"
          style={{
            background: 'radial-gradient(circle, #5B8AF2, transparent)',
            transform: 'translate(-30%, 30%)',
          }}
        />

        {/* Top row */}
        <div className="flex items-center justify-between mb-8 relative z-10">
          <div>
            <p className="text-white/50 text-sm font-medium">{greeting} 👋</p>
            <h1 className="text-2xl font-bold text-white mt-0.5">Your Finances</h1>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              <Bell size={18} color="rgba(255,255,255,0.7)" />
            </motion.button>
          </div>
        </div>

        {/* Main balance card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10"
        >
          <p className="text-white/50 text-sm mb-1">Net Balance This Month</p>
          <div className="flex items-end gap-3">
            <h2 className="text-5xl font-bold text-white tracking-tight">
              <AnimatedNumber value={netBalance} prefix="$" duration={1200} />
            </h2>
            <div
              className="flex items-center gap-1 mb-2 px-2.5 py-1 rounded-full"
              style={{
                background:
                  netBalance >= 0
                    ? 'rgba(48, 201, 129, 0.15)'
                    : 'rgba(255, 107, 107, 0.15)',
              }}
            >
              {netBalance >= 0 ? (
                <TrendingUp size={14} color="#30C981" />
              ) : (
                <TrendingDown size={14} color="#FF6B6B" />
              )}
              <span
                className="text-xs font-semibold"
                style={{ color: netBalance >= 0 ? '#30C981' : '#FF6B6B' }}
              >
                {netBalance >= 0 ? '+' : ''}
                {((netBalance / (state.monthlyIncome || 1)) * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          {/* Mini chart */}
          <div className="mt-4 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={last7Days}
                margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C5CFC" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7C5CFC" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#7C5CFC"
                  strokeWidth={2}
                  fill="url(#chartGrad)"
                  dot={false}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1C1C27',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  formatter={(v) => {
                    const num = typeof v === 'number' ? v : parseFloat(String(v ?? 0));
                    return [`$${isNaN(num) ? '0' : num.toFixed(0)}`, 'Spent'] as [string, string];
                  }}
                  labelFormatter={(l) => l}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="px-5 py-6 space-y-6">
        {/* Quick stats */}
        <div className="flex gap-3">
          <QuickStatCard
            label="Income"
            value={totalIncome}
            icon={<ArrowDownRight size={18} />}
            color="#30C981"
          />
          <QuickStatCard
            label="Spent"
            value={totalExpenses}
            icon={<ArrowUpRight size={18} />}
            color="#FF6B6B"
          />
        </div>

        {/* Budget progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-5 rounded-3xl"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white">Monthly Budget</h3>
              <p className="text-sm text-white/40 mt-0.5">
                {formatCurrency(totalExpenses)} of {formatCurrency(state.monthlyIncome)}
              </p>
            </div>
            <div className="flex items-center justify-center w-14 h-14">
              <SpendingRing
                percentage={Math.round(budgetUsed * 100)}
                size={56}
                strokeWidth={6}
                color={
                  budgetUsed > 0.9
                    ? '#FF6B6B'
                    : budgetUsed > 0.7
                    ? '#FFC300'
                    : '#7C5CFC'
                }
              >
                <span className="text-xs font-bold text-white">
                  {Math.round(budgetUsed * 100)}%
                </span>
              </SpendingRing>
            </div>
          </div>
          <div
            className="relative h-2 rounded-full overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.06)' }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(budgetUsed * 100, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background:
                  budgetUsed > 0.9
                    ? 'linear-gradient(90deg, #FF6B6B, #FF8E53)'
                    : budgetUsed > 0.7
                    ? 'linear-gradient(90deg, #FFC300, #FF6B6B)'
                    : 'linear-gradient(90deg, #7C5CFC, #5B8AF2)',
              }}
            />
          </div>
          <p className="text-xs text-white/30 mt-2">
            {formatCurrency(Math.max(0, state.monthlyIncome - totalExpenses))} remaining
          </p>
        </motion.div>

        {/* Financial Score */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-5 rounded-3xl flex items-center gap-4"
          style={{
            background:
              'linear-gradient(135deg, rgba(124, 92, 252, 0.15), rgba(91, 138, 242, 0.1))',
            border: '1px solid rgba(124, 92, 252, 0.2)',
          }}
        >
          <div
            className="p-3 rounded-2xl"
            style={{ background: 'rgba(124, 92, 252, 0.2)' }}
          >
            <Zap size={24} color="#7C5CFC" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-white/60">Financial Health Score</p>
            <div className="flex items-end gap-2 mt-0.5">
              <span
                className="text-3xl font-bold"
                style={{
                  color: score > 70 ? '#30C981' : score > 50 ? '#FFC300' : '#FF6B6B',
                }}
              >
                <AnimatedNumber value={score} duration={1500} />
              </span>
              <span className="text-white/40 text-sm mb-1">/ 100</span>
            </div>
          </div>
          <div className="text-right">
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{
                background:
                  score > 70
                    ? 'rgba(48, 201, 129, 0.15)'
                    : 'rgba(255, 195, 0, 0.15)',
                color: score > 70 ? '#30C981' : '#FFC300',
              }}
            >
              {score > 70 ? 'Great' : score > 50 ? 'Fair' : 'Low'}
            </span>
          </div>
        </motion.div>

        {/* Top Spending Categories */}
        {topCategories.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-white">Top Categories</h3>
              <button className="text-xs text-white/40 flex items-center gap-1">
                View all <ChevronRight size={14} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {topCategories.map(([cat, amount]) => {
                const pct =
                  totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
                const color = getCategoryColor(cat as any);
                return (
                  <motion.div
                    key={cat}
                    whileTap={{ scale: 0.97 }}
                    className="p-4 rounded-2xl"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-2xl">{getCategoryIcon(cat as any)}</span>
                      <span className="text-xs text-white/50 font-medium truncate">
                        {getCategoryName(cat as any)}
                      </span>
                    </div>
                    <p className="text-base font-bold text-white">
                      {formatCurrency(amount)}
                    </p>
                    <div
                      className="mt-2 h-1.5 rounded-full overflow-hidden"
                      style={{ background: 'rgba(255,255,255,0.06)' }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
                        className="h-full rounded-full"
                        style={{ background: color }}
                      />
                    </div>
                    <p className="text-xs mt-1" style={{ color: `${color}80` }}>
                      {pct.toFixed(0)}% of spend
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Upcoming Bills */}
        {upcomingSubs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-white">Upcoming Bills</h3>
              <button className="text-xs text-white/40 flex items-center gap-1">
                See all <ChevronRight size={14} />
              </button>
            </div>
            <div className="space-y-2">
              {upcomingSubs.map((sub) => (
                <motion.div
                  key={sub.id}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-3 p-4 rounded-2xl"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                    style={{ background: `${sub.color}20` }}
                  >
                    {sub.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-white">{sub.name}</p>
                    <p className="text-xs text-white/40 mt-0.5">
                      {sub.daysUntil === 0
                        ? 'Due today'
                        : sub.daysUntil === 1
                        ? 'Due tomorrow'
                        : `Due in ${sub.daysUntil} days`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">
                      {formatCurrency(sub.amount)}
                    </p>
                    <p
                      className="text-xs mt-0.5"
                      style={{
                        color:
                          sub.daysUntil <= 2
                            ? '#FF6B6B'
                            : sub.daysUntil <= 5
                            ? '#FFC300'
                            : 'rgba(255,255,255,0.3)',
                      }}
                    >
                      {sub.daysUntil === 0
                        ? '🔴 Today'
                        : sub.daysUntil <= 3
                        ? '🟡 Soon'
                        : '🟢 OK'}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Smart Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <h3 className="font-semibold text-white mb-3">Smart Insights</h3>
          <div className="space-y-2">
            {insights.slice(0, 2).map((insight, i) => (
              <InsightCard key={i} text={insight.text} icon={insight.icon} />
            ))}
          </div>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-white">Recent Activity</h3>
            <button className="text-xs text-white/40 flex items-center gap-1">
              All <ChevronRight size={14} />
            </button>
          </div>
          <div className="space-y-2">
            {recentTxns.map((txn, i) => (
              <motion.div
                key={txn.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                className="flex items-center gap-3 p-4 rounded-2xl"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                  style={{ background: `${getCategoryColor(txn.category)}20` }}
                >
                  {getCategoryIcon(txn.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {txn.description}
                  </p>
                  <p className="text-xs text-white/40 mt-0.5">
                    {format(parseISO(txn.date), 'MMM d')}
                  </p>
                </div>
                <span
                  className="text-sm font-bold"
                  style={{ color: txn.type === 'income' ? '#30C981' : '#FF6B6B' }}
                >
                  {txn.type === 'income' ? '+' : '-'}
                  {formatCurrency(txn.amount)}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom padding for FAB + nav */}
        <div className="h-6" />
      </div>

      <FloatingActionButton onClick={() => setShowAddModal(true)} />
      <AddTransactionModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
    </div>
  );
}
