'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useStore } from '@/lib/store';
import { CATEGORIES } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import { CategoryId, TransactionType } from '@/lib/types';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AddTransactionModal({ open, onClose }: Props) {
  const { dispatch } = useStore();
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CategoryId>('food');
  const [notes, setNotes] = useState('');
  const [recurring, setRecurring] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = () => {
    if (!amount || !description) return;
    dispatch({
      type: 'ADD_TRANSACTION',
      payload: {
        id: generateId(),
        amount: parseFloat(amount),
        type,
        category,
        description,
        date: new Date(date).toISOString(),
        recurring,
        notes,
      },
    });
    setAmount('');
    setDescription('');
    setNotes('');
    setRecurring(false);
    onClose();
  };

  const expenseCategories = Object.values(CATEGORIES).filter((c) => c.id !== 'income');
  const incomeCategories = [CATEGORIES.income];
  const cats = type === 'income' ? incomeCategories : expenseCategories;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50 rounded-t-3xl overflow-hidden"
            style={{
              background: '#1A1A27',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div
                className="w-10 h-1 rounded-full"
                style={{ background: 'rgba(255,255,255,0.2)' }}
              />
            </div>

            <div className="px-5 pb-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Add Transaction</h2>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: 'rgba(255,255,255,0.08)' }}
                >
                  <X size={16} color="white" />
                </button>
              </div>

              {/* Type toggle */}
              <div
                className="flex p-1 rounded-2xl mb-5"
                style={{ background: 'rgba(255,255,255,0.06)' }}
              >
                {(['expense', 'income'] as TransactionType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setType(t);
                      setCategory(t === 'income' ? 'income' : 'food');
                    }}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
                    style={{
                      background:
                        type === t
                          ? t === 'income'
                            ? '#30C981'
                            : '#FF6B6B'
                          : 'transparent',
                      color: type === t ? 'white' : 'rgba(255,255,255,0.4)',
                    }}
                  >
                    {t === 'expense' ? '📤 Expense' : '📥 Income'}
                  </button>
                ))}
              </div>

              {/* Amount */}
              <div className="mb-4">
                <div
                  className="flex items-center gap-2 p-4 rounded-2xl"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <span className="text-2xl font-bold text-white/40">$</span>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="flex-1 text-3xl font-bold bg-transparent border-none outline-none text-white placeholder-white/20"
                    inputMode="decimal"
                    style={{ background: 'transparent', border: 'none' }}
                  />
                </div>
              </div>

              {/* Description */}
              <input
                type="text"
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl text-sm text-white mb-4"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              />

              {/* Date */}
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl text-sm text-white mb-4"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  colorScheme: 'dark',
                }}
              />

              {/* Categories */}
              <div className="mb-4">
                <p className="text-xs text-white/40 mb-2 font-medium">CATEGORY</p>
                <div className="flex flex-wrap gap-2">
                  {cats.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.id)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                      style={{
                        background:
                          category === cat.id
                            ? `${cat.color}30`
                            : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${
                          category === cat.id
                            ? cat.color
                            : 'rgba(255,255,255,0.08)'
                        }`,
                        color:
                          category === cat.id
                            ? cat.color
                            : 'rgba(255,255,255,0.5)',
                      }}
                    >
                      {cat.icon} {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recurring toggle */}
              <div className="flex items-center justify-between py-3 mb-5">
                <span className="text-sm text-white/70">Recurring expense</span>
                <button
                  onClick={() => setRecurring(!recurring)}
                  className="w-12 h-6 rounded-full transition-all duration-200 relative"
                  style={{
                    background: recurring ? '#7C5CFC' : 'rgba(255,255,255,0.12)',
                  }}
                >
                  <motion.div
                    animate={{ x: recurring ? 24 : 2 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
                  />
                </button>
              </div>

              {/* Submit */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleSubmit}
                disabled={!amount || !description}
                className="w-full py-4 rounded-2xl text-base font-bold text-white transition-all"
                style={{
                  background:
                    !amount || !description
                      ? 'rgba(124, 92, 252, 0.3)'
                      : 'linear-gradient(135deg, #7C5CFC, #5B8AF2)',
                  opacity: !amount || !description ? 0.5 : 1,
                }}
              >
                Add Transaction
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
