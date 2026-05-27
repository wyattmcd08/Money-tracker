'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/lib/store';
import { formatCurrency, getMonthTransactions, getTotalExpenses, getTotalIncome, getSpendingByCategory, getMonthlyTrend, getCategoryColor, getCategoryName, getCategoryIcon } from '@/lib/utils';
import { CategoryId } from '@/lib/types';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area, LineChart, Line,
} from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';

const RADIAN = Math.PI / 180;
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  if (percent < 0.05) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function AnalyticsPage() {
  const { state } = useStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'categories' | 'trends'>('overview');

  const monthTxns = getMonthTransactions(state.transactions);
  const totalExpenses = getTotalExpenses(monthTxns);
  const totalIncome = getTotalIncome(monthTxns);
  const spendingByCategory = getSpendingByCategory(monthTxns);
  const trend = getMonthlyTrend(state.transactions, 6);

  const pieData = Object.entries(spendingByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6)
    .map(([cat, amount]) => ({
      name: getCategoryName(cat as CategoryId),
      value: amount,
      color: getCategoryColor(cat as CategoryId),
      icon: getCategoryIcon(cat as CategoryId),
      cat,
    }));

  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  const tooltipStyle = {
    background: '#1C1C27',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12,
    fontSize: 12,
    color: '#F1F1F5',
  };

  return (
    <div className="min-h-screen page-transition" style={{ background: '#0A0A12' }}>
      {/* Header */}
      <div className="px-5 pt-14 pb-6" style={{ background: 'linear-gradient(160deg, #0F0A22 0%, #0A0A12 100%)' }}>
        <h1 className="text-2xl font-bold text-white mb-1">Analytics</h1>
        <p className="text-white/40 text-sm">Your financial insights</p>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-3 mt-5">
          <div className="p-3 rounded-2xl text-center" style={{ background: 'rgba(48, 201, 129, 0.1)', border: '1px solid rgba(48, 201, 129, 0.15)' }}>
            <p className="text-xs text-white/40 mb-1">Income</p>
            <p className="text-base font-bold" style={{ color: '#30C981' }}>{formatCurrency(totalIncome)}</p>
          </div>
          <div className="p-3 rounded-2xl text-center" style={{ background: 'rgba(255, 107, 107, 0.1)', border: '1px solid rgba(255, 107, 107, 0.15)' }}>
            <p className="text-xs text-white/40 mb-1">Spent</p>
            <p className="text-base font-bold" style={{ color: '#FF6B6B' }}>{formatCurrency(totalExpenses)}</p>
          </div>
          <div className="p-3 rounded-2xl text-center" style={{ background: 'rgba(124, 92, 252, 0.1)', border: '1px solid rgba(124, 92, 252, 0.15)' }}>
            <p className="text-xs text-white/40 mb-1">Saved</p>
            <p className="text-base font-bold" style={{ color: '#7C5CFC' }}>{savingsRate.toFixed(0)}%</p>
          </div>
        </div>
      </div>

      <div className="px-5 space-y-6 pb-10">
        {/* Tab switcher */}
        <div className="flex p-1 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
          {(['overview', 'categories', 'trends'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all duration-200"
              style={{
                background: activeTab === tab ? '#7C5CFC' : 'transparent',
                color: activeTab === tab ? 'white' : 'rgba(255,255,255,0.4)',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            {/* Pie chart */}
            <div className="p-5 rounded-3xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <h3 className="font-semibold text-white mb-4">Spending Breakdown</h3>
              <div style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      labelLine={false}
                      label={renderCustomLabel}
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(v: any) => [formatCurrency(Number(v) || 0), '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 mt-2">
                {pieData.map((entry) => (
                  <div key={entry.cat} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: entry.color }} />
                    <span className="text-xs text-white/60 truncate">{entry.name}</span>
                    <span className="text-xs font-semibold text-white ml-auto">{formatCurrency(entry.value)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Income vs Expenses bar chart */}
            <div className="p-5 rounded-3xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <h3 className="font-semibold text-white mb-4">Income vs Expenses</h3>
              <div style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [formatCurrency(Number(v) || 0), '']} />
                    <Bar dataKey="income" fill="#30C981" radius={[6, 6, 0, 0]} maxBarSize={24} />
                    <Bar dataKey="expenses" fill="#FF6B6B" radius={[6, 6, 0, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 mt-3">
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{ background: '#30C981' }} /><span className="text-xs text-white/50">Income</span></div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{ background: '#FF6B6B' }} /><span className="text-xs text-white/50">Expenses</span></div>
              </div>
            </div>

            {/* Savings trend */}
            <div className="p-5 rounded-3xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <h3 className="font-semibold text-white mb-4">Savings Trend</h3>
              <div style={{ height: 160 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7C5CFC" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#7C5CFC" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [formatCurrency(Number(v) || 0), 'Saved']} />
                    <Area type="monotone" dataKey="savings" stroke="#7C5CFC" strokeWidth={2.5} fill="url(#savingsGrad)" dot={{ fill: '#7C5CFC', r: 4 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'categories' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            {Object.entries(spendingByCategory)
              .sort(([, a], [, b]) => b - a)
              .map(([cat, amount]) => {
                const pct = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
                const color = getCategoryColor(cat as CategoryId);
                return (
                  <motion.div
                    key={cat}
                    whileTap={{ scale: 0.98 }}
                    className="p-4 rounded-2xl"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                        style={{ background: `${color}20` }}>
                        {getCategoryIcon(cat as CategoryId)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-white">{getCategoryName(cat as CategoryId)}</p>
                        <p className="text-xs text-white/40">{pct.toFixed(1)}% of total spending</p>
                      </div>
                      <p className="text-base font-bold text-white">{formatCurrency(amount)}</p>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ background: color }}
                      />
                    </div>
                  </motion.div>
                );
              })}
          </motion.div>
        )}

        {activeTab === 'trends' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            <div className="p-5 rounded-3xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <h3 className="font-semibold text-white mb-4">6-Month Spending</h3>
              <div style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [formatCurrency(Number(v) || 0), '']} />
                    <Line type="monotone" dataKey="expenses" stroke="#FF6B6B" strokeWidth={2.5} dot={{ fill: '#FF6B6B', r: 4, strokeWidth: 0 }} />
                    <Line type="monotone" dataKey="income" stroke="#30C981" strokeWidth={2.5} dot={{ fill: '#30C981', r: 4, strokeWidth: 0 }} strokeDasharray="5 3" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Month comparison */}
            {trend.length >= 2 && (
              <div className="p-5 rounded-3xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="font-semibold text-white mb-4">Month-over-Month</h3>
                <div className="space-y-3">
                  {trend.slice(-3).reverse().map((m, i) => {
                    const prev = trend[trend.length - 3 + (2 - i) - 1];
                    const change = prev ? ((m.expenses - prev.expenses) / (prev.expenses || 1)) * 100 : 0;
                    return (
                      <div key={m.month} className="flex items-center justify-between py-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                            style={{ background: 'rgba(255,255,255,0.06)' }}>
                            <span className="text-xs font-bold text-white">{m.month.slice(0, 1)}</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">{m.month}</p>
                            <p className="text-xs text-white/40">{formatCurrency(m.expenses)} spent</p>
                          </div>
                        </div>
                        {prev && (
                          <div className="flex items-center gap-1.5">
                            {change > 0 ? <TrendingUp size={14} color="#FF6B6B" /> : <TrendingDown size={14} color="#30C981" />}
                            <span className="text-sm font-semibold" style={{ color: change > 0 ? '#FF6B6B' : '#30C981' }}>
                              {change > 0 ? '+' : ''}{change.toFixed(0)}%
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
