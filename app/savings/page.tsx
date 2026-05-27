'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Trash2, Target } from 'lucide-react';
import { useStore } from '@/lib/store';
import { formatCurrency, generateId } from '@/lib/utils';
import { differenceInDays, parseISO } from 'date-fns';
import SpendingRing from '@/components/SpendingRing';

function AddGoalModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [current, setCurrent] = useState('');
  const [deadline, setDeadline] = useState('');
  const [icon, setIcon] = useState('🎯');

  const icons = ['🎯', '🚗', '✈️', '💻', '🏠', '💰', '📈', '🛡️', '🎓', '💍', '🎮', '👟'];

  const handleAdd = () => {
    if (!name || !target) return;
    dispatch({
      type: 'ADD_SAVINGS_GOAL',
      payload: {
        id: generateId(),
        name,
        targetAmount: parseFloat(target),
        currentAmount: parseFloat(current) || 0,
        deadline: deadline ? new Date(deadline).toISOString() : undefined,
        icon,
        color: '#7C5CFC',
        gradient: ['#7C5CFC', '#5B8AF2'],
      },
    });
    setName(''); setTarget(''); setCurrent(''); setDeadline(''); setIcon('🎯');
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
              <h2 className="text-xl font-bold text-white">New Savings Goal</h2>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.08)' }}
              >
                <X size={16} color="white" />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-xs text-white/40 mb-2 font-medium">ICON</p>
              <div className="flex flex-wrap gap-2">
                {icons.map(ic => (
                  <button
                    key={ic} onClick={() => setIcon(ic)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all"
                    style={{
                      background: icon === ic ? 'rgba(124, 92, 252, 0.3)' : 'rgba(255,255,255,0.06)',
                      border: icon === ic ? '1px solid #7C5CFC' : '1px solid transparent',
                    }}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text" placeholder="Goal name (e.g. Vacation Fund)" value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl text-sm text-white mb-3"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            />
            <div className="flex gap-3 mb-3">
              <input
                type="number" placeholder="Target amount" value={target}
                onChange={e => setTarget(e.target.value)}
                className="flex-1 px-4 py-3.5 rounded-2xl text-sm text-white"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              />
              <input
                type="number" placeholder="Already saved" value={current}
                onChange={e => setCurrent(e.target.value)}
                className="flex-1 px-4 py-3.5 rounded-2xl text-sm text-white"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              />
            </div>
            <input
              type="date" value={deadline} onChange={e => setDeadline(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl text-sm text-white mb-5"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', colorScheme: 'dark' }}
            />

            <motion.button
              whileTap={{ scale: 0.97 }} onClick={handleAdd}
              className="w-full py-4 rounded-2xl text-base font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #7C5CFC, #5B8AF2)' }}
            >
              Create Goal
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default function SavingsPage() {
  const { state, dispatch } = useStore();
  const [showAdd, setShowAdd] = useState(false);

  const totalSaved = state.savingsGoals.reduce((s, g) => s + g.currentAmount, 0);
  const totalTarget = state.savingsGoals.reduce((s, g) => s + g.targetAmount, 0);
  const overallPct = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <div className="min-h-screen page-transition" style={{ background: '#0A0A12' }}>
      <div
        className="px-5 pt-14 pb-6"
        style={{ background: 'linear-gradient(160deg, #0F0A22 0%, #0A0A12 100%)' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Savings</h1>
            <p className="text-white/40 text-sm mt-0.5">Your financial goals</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }} onClick={() => setShowAdd(true)}
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #7C5CFC, #5B8AF2)' }}
          >
            <Plus size={20} color="white" />
          </motion.button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 p-5 rounded-3xl flex items-center gap-5"
          style={{ background: 'rgba(124, 92, 252, 0.1)', border: '1px solid rgba(124, 92, 252, 0.2)' }}
        >
          <SpendingRing percentage={overallPct} size={80} strokeWidth={8} color="#7C5CFC">
            <span className="text-sm font-bold text-white">{Math.round(overallPct)}%</span>
          </SpendingRing>
          <div>
            <p className="text-xs text-white/50 mb-1">Total Saved</p>
            <p className="text-2xl font-bold text-white">{formatCurrency(totalSaved)}</p>
            <p className="text-sm text-white/40 mt-0.5">of {formatCurrency(totalTarget)} goal</p>
          </div>
        </motion.div>
      </div>

      <div className="px-5 py-4 space-y-4 pb-10">
        {state.savingsGoals.map((goal, i) => {
          const pct = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
          const remaining = goal.targetAmount - goal.currentAmount;
          const daysLeft = goal.deadline
            ? differenceInDays(parseISO(goal.deadline), new Date())
            : null;

          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="p-5 rounded-3xl"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                    style={{ background: `${goal.color}20` }}
                  >
                    {goal.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{goal.name}</h3>
                    {daysLeft !== null && (
                      <p
                        className="text-xs mt-0.5"
                        style={{ color: daysLeft < 30 ? '#FF6B6B' : 'rgba(255,255,255,0.4)' }}
                      >
                        {daysLeft > 0 ? `${daysLeft} days left` : 'Past deadline'}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => dispatch({ type: 'DELETE_SAVINGS_GOAL', payload: goal.id })}
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(255,107,107,0.1)' }}
                >
                  <Trash2 size={13} color="#FF6B6B" />
                </button>
              </div>

              <div className="flex items-center gap-4 mb-4">
                <SpendingRing percentage={pct} size={64} strokeWidth={7} color={goal.color}>
                  <span className="text-xs font-bold text-white">{Math.round(pct)}%</span>
                </SpendingRing>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-bold text-white">{formatCurrency(goal.currentAmount)}</span>
                    <span className="text-white/40">{formatCurrency(goal.targetAmount)}</span>
                  </div>
                  <div
                    className="h-2 rounded-full overflow-hidden"
                    style={{ background: 'rgba(255,255,255,0.06)' }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(pct, 100)}%` }}
                      transition={{ duration: 1, ease: 'easeOut', delay: 0.2 + i * 0.1 }}
                      className="h-full rounded-full"
                      style={{ background: `linear-gradient(90deg, ${goal.gradient[0]}, ${goal.gradient[1]})` }}
                    />
                  </div>
                  <p className="text-xs text-white/30 mt-1.5">{formatCurrency(remaining)} remaining</p>
                </div>
              </div>

              {pct >= 100 ? (
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{ background: 'rgba(48, 201, 129, 0.15)' }}
                >
                  <span>🎉</span>
                  <span className="text-xs font-semibold" style={{ color: '#30C981' }}>Goal achieved!</span>
                </div>
              ) : pct >= 75 ? (
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{ background: 'rgba(124, 92, 252, 0.15)' }}
                >
                  <span>🔥</span>
                  <span className="text-xs font-semibold" style={{ color: '#7C5CFC' }}>Almost there!</span>
                </div>
              ) : null}
            </motion.div>
          );
        })}

        {state.savingsGoals.length === 0 && (
          <div className="py-20 text-center">
            <Target size={48} color="rgba(255,255,255,0.1)" className="mx-auto mb-4" />
            <p className="text-white/40">No savings goals yet</p>
            <p className="text-white/20 text-sm mt-1">Tap + to create your first goal</p>
          </div>
        )}
      </div>

      <AddGoalModal open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  );
}
