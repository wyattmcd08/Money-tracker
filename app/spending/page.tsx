'use client';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Trash2, ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useStore } from '@/lib/store';
import { formatCurrency, formatDate, getMonthTransactions, getTotalExpenses, getTotalIncome, getCategoryIcon, getCategoryName, getCategoryColor } from '@/lib/utils';
import { CategoryId } from '@/lib/types';
import { CATEGORIES } from '@/lib/constants';
import AddTransactionModal from '@/components/AddTransactionModal';
import FloatingActionButton from '@/components/FloatingActionButton';
import { format, parseISO } from 'date-fns';

type Filter = 'all' | 'expense' | 'income';

export default function SpendingPage() {
  const { state, dispatch } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedCat, setSelectedCat] = useState<CategoryId | 'all'>('all');

  const monthTxns = getMonthTransactions(state.transactions);
  const totalExpenses = getTotalExpenses(monthTxns);
  const totalIncome = getTotalIncome(monthTxns);

  const filtered = useMemo(() => {
    return [...state.transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .filter(t => {
        if (filter === 'expense' && t.type !== 'expense') return false;
        if (filter === 'income' && t.type !== 'income') return false;
        if (selectedCat !== 'all' && t.category !== selectedCat) return false;
        if (search && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      });
  }, [state.transactions, filter, selectedCat, search]);

  // Group by date
  const grouped = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    filtered.forEach(t => {
      const key = format(parseISO(t.date), 'yyyy-MM-dd');
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    });
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered]);

  const deleteTransaction = (id: string) => {
    dispatch({ type: 'DELETE_TRANSACTION', payload: id });
  };

  return (
    <div className="min-h-screen page-transition" style={{ background: '#0A0A12' }}>
      {/* Header */}
      <div className="px-5 pt-14 pb-6" style={{ background: 'linear-gradient(160deg, #0F0A22 0%, #0A0A12 100%)' }}>
        <h1 className="text-2xl font-bold text-white mb-1">Spending</h1>
        <p className="text-white/40 text-sm">All your transactions</p>

        {/* Stats row */}
        <div className="flex gap-3 mt-5">
          <div className="flex-1 p-4 rounded-2xl" style={{ background: 'rgba(48, 201, 129, 0.1)', border: '1px solid rgba(48, 201, 129, 0.2)' }}>
            <div className="flex items-center gap-1 mb-1">
              <ArrowDownRight size={14} color="#30C981" />
              <span className="text-xs text-white/50">Income</span>
            </div>
            <p className="text-xl font-bold" style={{ color: '#30C981' }}>{formatCurrency(totalIncome)}</p>
          </div>
          <div className="flex-1 p-4 rounded-2xl" style={{ background: 'rgba(255, 107, 107, 0.1)', border: '1px solid rgba(255, 107, 107, 0.2)' }}>
            <div className="flex items-center gap-1 mb-1">
              <ArrowUpRight size={14} color="#FF6B6B" />
              <span className="text-xs text-white/50">Spent</span>
            </div>
            <p className="text-xl font-bold" style={{ color: '#FF6B6B' }}>{formatCurrency(totalExpenses)}</p>
          </div>
        </div>
      </div>

      <div className="px-5 space-y-4">
        {/* Search */}
        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <Search size={18} color="rgba(255,255,255,0.3)" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 text-sm text-white bg-transparent border-none outline-none placeholder-white/30"
            style={{ background: 'transparent', border: 'none' }}
          />
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(['all', 'expense', 'income'] as Filter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all"
              style={{
                background: filter === f ? '#7C5CFC' : 'rgba(255,255,255,0.06)',
                color: filter === f ? 'white' : 'rgba(255,255,255,0.5)',
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
          <div className="w-px" />
          {Object.values(CATEGORIES).slice(0, 6).map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(selectedCat === cat.id ? 'all' : cat.id)}
              className="flex items-center gap-1 px-3 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all"
              style={{
                background: selectedCat === cat.id ? `${cat.color}30` : 'rgba(255,255,255,0.06)',
                color: selectedCat === cat.id ? cat.color : 'rgba(255,255,255,0.5)',
                border: selectedCat === cat.id ? `1px solid ${cat.color}60` : '1px solid transparent',
              }}
            >
              {cat.icon} {cat.name.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Transactions grouped by date */}
        <div className="space-y-4 pb-8">
          {grouped.map(([dateKey, txns]) => {
            const dayTotal = txns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
            return (
              <motion.div
                key={dateKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-white/40">
                    {format(parseISO(dateKey), 'EEEE, MMMM d')}
                  </p>
                  {dayTotal > 0 && (
                    <p className="text-xs font-semibold" style={{ color: '#FF6B6B' }}>-{formatCurrency(dayTotal)}</p>
                  )}
                </div>
                <div className="space-y-2">
                  {txns.map((txn, i) => (
                    <motion.div
                      key={txn.id}
                      layout
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex items-center gap-3 p-4 rounded-2xl"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                    >
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                        style={{ background: `${getCategoryColor(txn.category)}15` }}>
                        {getCategoryIcon(txn.category)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{txn.description}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: `${getCategoryColor(txn.category)}15`, color: getCategoryColor(txn.category), fontSize: 10 }}>
                            {getCategoryName(txn.category)}
                          </span>
                          {txn.recurring && <span className="text-xs text-white/30">🔄 Recurring</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold"
                          style={{ color: txn.type === 'income' ? '#30C981' : '#FF6B6B' }}>
                          {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                        </span>
                        <button
                          onClick={() => deleteTransaction(txn.id)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ background: 'rgba(255,107,107,0.1)' }}
                        >
                          <Trash2 size={13} color="#FF6B6B" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-5xl mb-3">🔍</p>
              <p className="text-white/40 text-sm">No transactions found</p>
            </div>
          )}
        </div>
      </div>

      <FloatingActionButton onClick={() => setShowAdd(true)} />
      <AddTransactionModal open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  );
}
