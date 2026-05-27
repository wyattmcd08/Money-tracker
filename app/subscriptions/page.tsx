'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Trash2, Calendar, AlertCircle } from 'lucide-react';
import { useStore } from '@/lib/store';
import { formatCurrency, getDaysUntil, generateId } from '@/lib/utils';
import { CategoryId } from '@/lib/types';

function AddSubModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDay, setDueDay] = useState('1');
  const [icon, setIcon] = useState('📱');
  const [color, setColor] = useState('#7C5CFC');

  const icons = ['📱', '🎬', '🎵', '🏋️', '☁️', '🎮', '📰', '🎓', '🛡️', '🏠', '💊', '🚗'];
  const colors = ['#7C5CFC', '#FF6B6B', '#30C981', '#3B82F6', '#F59E0B', '#EC4899', '#10B981', '#1DB954'];

  const handleAdd = () => {
    if (!name || !amount) return;
    dispatch({
      type: 'ADD_SUBSCRIPTION',
      payload: {
        id: generateId(),
        name,
        amount: parseFloat(amount),
        dueDay: parseInt(dueDay),
        category: 'subscriptions' as CategoryId,
        icon,
        color,
        active: true,
      },
    });
    setName(''); setAmount(''); setDueDay('1'); setIcon('📱');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
          />
          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50 rounded-t-3xl p-5"
            style={{ background: '#1A1A27', paddingBottom: 'calc(24px + env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="flex justify-center mb-3">
              <div className="w-10 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.2)' }} />
            </div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">New Subscription</h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.08)' }}
              >
                <X size={16} color="white" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {icons.map(ic => (
                <button
                  key={ic} onClick={() => setIcon(ic)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                  style={{
                    background: icon === ic ? `${color}30` : 'rgba(255,255,255,0.06)',
                    border: icon === ic ? `1px solid ${color}` : '1px solid transparent',
                  }}
                >
                  {ic}
                </button>
              ))}
            </div>

            <div className="flex gap-2 mb-4">
              {colors.map(c => (
                <button
                  key={c} onClick={() => setColor(c)}
                  className="w-7 h-7 rounded-full border-2 transition-all"
                  style={{ background: c, borderColor: color === c ? 'white' : 'transparent' }}
                />
              ))}
            </div>

            <input
              type="text" placeholder="Service name" value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl text-sm text-white mb-3"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            />
            <div className="flex gap-3 mb-5">
              <input
                type="number" placeholder="Amount ($)" value={amount}
                onChange={e => setAmount(e.target.value)}
                className="flex-1 px-4 py-3.5 rounded-2xl text-sm text-white"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              />
              <input
                type="number" placeholder="Due day" value={dueDay}
                onChange={e => setDueDay(e.target.value)}
                min="1" max="31"
                className="w-28 px-4 py-3.5 rounded-2xl text-sm text-white"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }} onClick={handleAdd}
              className="w-full py-4 rounded-2xl text-base font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #7C5CFC, #5B8AF2)' }}
            >
              Add Subscription
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default function SubscriptionsPage() {
  const { state, dispatch } = useStore();
  const [showAdd, setShowAdd] = useState(false);

  const activeSubs = state.subscriptions.filter(s => s.active);
  const monthlyTotal = activeSubs.reduce((sum, s) => sum + s.amount, 0);
  const yearlyTotal = monthlyTotal * 12;

  const withDays = activeSubs
    .map(s => ({ ...s, daysUntil: getDaysUntil(s.dueDay) }))
    .sort((a, b) => a.daysUntil - b.daysUntil);

  const upcoming = withDays.filter(s => s.daysUntil <= 7);

  return (
    <div className="min-h-screen page-transition" style={{ background: '#0A0A12' }}>
      <div
        className="px-5 pt-14 pb-6"
        style={{ background: 'linear-gradient(160deg, #0F0A22 0%, #0A0A12 100%)' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Subscriptions</h1>
            <p className="text-white/40 text-sm mt-0.5">Recurring payments</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }} onClick={() => setShowAdd(true)}
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #7C5CFC, #5B8AF2)' }}
          >
            <Plus size={20} color="white" />
          </motion.button>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-5">
          <div
            className="p-4 rounded-2xl"
            style={{ background: 'rgba(255, 107, 107, 0.1)', border: '1px solid rgba(255, 107, 107, 0.2)' }}
          >
            <p className="text-xs text-white/50 mb-1">Monthly Total</p>
            <p className="text-xl font-bold" style={{ color: '#FF6B6B' }}>{formatCurrency(monthlyTotal)}</p>
          </div>
          <div
            className="p-4 rounded-2xl"
            style={{ background: 'rgba(255, 107, 107, 0.06)', border: '1px solid rgba(255, 107, 107, 0.12)' }}
          >
            <p className="text-xs text-white/50 mb-1">Yearly Total</p>
            <p className="text-xl font-bold text-white">{formatCurrency(yearlyTotal)}</p>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-5 pb-10">
        {upcoming.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl flex items-start gap-3"
            style={{ background: 'rgba(255, 195, 0, 0.08)', border: '1px solid rgba(255, 195, 0, 0.2)' }}
          >
            <AlertCircle size={18} color="#FFC300" className="mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-white">Upcoming payments</p>
              <p className="text-xs text-white/50 mt-0.5">
                {upcoming.map(s => s.name).join(', ')} due within 7 days
              </p>
            </div>
          </motion.div>
        )}

        <div className="space-y-3">
          {withDays.map((sub, i) => (
            <motion.div
              key={sub.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center gap-3 p-4 rounded-2xl"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ background: `${sub.color}20` }}
              >
                {sub.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{sub.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Calendar size={11} color="rgba(255,255,255,0.3)" />
                  <p className="text-xs text-white/40">
                    {sub.daysUntil === 0
                      ? 'Due today'
                      : sub.daysUntil === 1
                      ? 'Due tomorrow'
                      : `Due in ${sub.daysUntil} days`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-sm font-bold text-white">{formatCurrency(sub.amount)}</p>
                  <p
                    className="text-xs mt-0.5"
                    style={{
                      color:
                        sub.daysUntil === 0
                          ? '#FF6B6B'
                          : sub.daysUntil <= 3
                          ? '#FFC300'
                          : 'rgba(255,255,255,0.25)',
                    }}
                  >
                    /mo
                  </p>
                </div>
                <button
                  onClick={() => dispatch({ type: 'DELETE_SUBSCRIPTION', payload: sub.id })}
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(255,107,107,0.1)' }}
                >
                  <Trash2 size={13} color="#FF6B6B" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {activeSubs.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-5xl mb-3">📭</p>
            <p className="text-white/40">No subscriptions added yet</p>
            <p className="text-white/20 text-sm mt-1">Tap + to add your first subscription</p>
          </div>
        )}
      </div>

      <AddSubModal open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  );
}
