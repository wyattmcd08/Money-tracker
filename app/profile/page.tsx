'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/lib/store';
import { formatCurrency, getMonthTransactions, getTotalExpenses, getTotalIncome } from '@/lib/utils';
import { User, DollarSign, BarChart2, Shield, Bell, ChevronRight, Trash2 } from 'lucide-react';

export default function ProfilePage() {
  const { state, dispatch } = useStore();
  const [income, setIncome] = useState(state.monthlyIncome.toString());
  const [editing, setEditing] = useState(false);

  const monthTxns = getMonthTransactions(state.transactions);
  const totalExpenses = getTotalExpenses(monthTxns);
  const totalIncome = getTotalIncome(monthTxns);
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100) : 0;

  const saveIncome = () => {
    dispatch({ type: 'SET_MONTHLY_INCOME', payload: parseFloat(income) || 0 });
    setEditing(false);
  };

  const stats = [
    { label: 'Transactions', value: state.transactions.length.toString(), icon: '📋' },
    { label: 'Savings Goals', value: state.savingsGoals.length.toString(), icon: '🎯' },
    { label: 'Subscriptions', value: state.subscriptions.filter(s => s.active).length.toString(), icon: '🔄' },
    { label: 'Savings Rate', value: `${savingsRate.toFixed(0)}%`, icon: '📈' },
  ];

  return (
    <div className="min-h-screen page-transition" style={{ background: '#0A0A12' }}>
      <div className="px-5 pt-14 pb-8" style={{ background: 'linear-gradient(160deg, #0F0A22 0%, #0A0A12 100%)' }}>
        {/* Avatar */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-3 text-4xl"
            style={{ background: 'linear-gradient(135deg, #7C5CFC, #5B8AF2)' }}>
            💰
          </div>
          <h1 className="text-xl font-bold text-white">My Finances</h1>
          <p className="text-white/40 text-sm mt-0.5">Personal Finance Dashboard</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="p-4 rounded-2xl text-center"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-2xl mb-1">{s.icon}</p>
              <p className="text-xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-white/40 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 py-4 space-y-4 pb-10">
        {/* Monthly Income */}
        <div className="p-5 rounded-3xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl" style={{ background: 'rgba(48, 201, 129, 0.15)' }}>
                <DollarSign size={20} color="#30C981" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Monthly Income</p>
                <p className="text-xs text-white/40">Used for budget calculations</p>
              </div>
            </div>
            <button onClick={() => setEditing(!editing)} className="text-xs font-semibold px-3 py-1.5 rounded-xl"
              style={{ background: 'rgba(124, 92, 252, 0.15)', color: '#7C5CFC' }}>
              {editing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {editing ? (
            <div className="flex gap-3">
              <input type="number" value={income} onChange={e => setIncome(e.target.value)}
                className="flex-1 px-4 py-3 rounded-2xl text-white font-bold text-lg"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(124, 92, 252, 0.4)' }} />
              <motion.button whileTap={{ scale: 0.95 }} onClick={saveIncome}
                className="px-5 py-3 rounded-2xl font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #7C5CFC, #5B8AF2)' }}>
                Save
              </motion.button>
            </div>
          ) : (
            <p className="text-3xl font-bold text-white">{formatCurrency(state.monthlyIncome)}</p>
          )}
        </div>

        {/* Settings rows */}
        {[
          { icon: <BarChart2 size={20} color="#5B8AF2" />, bg: 'rgba(91, 138, 242, 0.15)', label: 'Analytics & Reports', sub: 'View detailed breakdowns' },
          { icon: <Bell size={20} color="#F59E0B" />, bg: 'rgba(245, 158, 11, 0.15)', label: 'Notifications', sub: 'Bill reminders, insights' },
          { icon: <Shield size={20} color="#30C981" />, bg: 'rgba(48, 201, 129, 0.15)', label: 'Privacy & Security', sub: 'Data stored locally' },
        ].map((item) => (
          <motion.div
            key={item.label}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-3 p-4 rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="p-2.5 rounded-xl" style={{ background: item.bg }}>{item.icon}</div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">{item.label}</p>
              <p className="text-xs text-white/40 mt-0.5">{item.sub}</p>
            </div>
            <ChevronRight size={16} color="rgba(255,255,255,0.2)" />
          </motion.div>
        ))}

        {/* Reset data */}
        <div className="p-4 rounded-2xl" style={{ background: 'rgba(255, 107, 107, 0.05)', border: '1px solid rgba(255, 107, 107, 0.15)' }}>
          <p className="text-xs text-white/40 text-center mb-3">Your data is stored locally on this device</p>
          <p className="text-xs text-center" style={{ color: 'rgba(255,107,107,0.6)' }}>
            Clearing browser data will reset all transactions
          </p>
        </div>

        <div className="text-center pt-4">
          <p className="text-xs text-white/20">Finova v1.0 • Personal Finance App</p>
          <p className="text-xs text-white/10 mt-1">Built with ❤️</p>
        </div>
      </div>
    </div>
  );
}
