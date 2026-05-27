'use client';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, CreditCard, BarChart3, Target, User } from 'lucide-react';

const tabs = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/spending', icon: CreditCard, label: 'Spending' },
  { path: '/analytics', icon: BarChart3, label: 'Analytics' },
  { path: '/savings', icon: Target, label: 'Savings' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50 px-2"
      style={{ paddingBottom: 'calc(8px + env(safe-area-inset-bottom, 0px))' }}
    >
      <div
        className="glass rounded-3xl border border-white/10 px-2 py-2"
        style={{ background: 'rgba(16, 16, 24, 0.92)' }}
      >
        <div className="flex items-center justify-around">
          {tabs.map((tab) => {
            const isActive = pathname === tab.path;
            const Icon = tab.icon;
            return (
              <button
                key={tab.path}
                onClick={() => router.push(tab.path)}
                className="relative flex flex-col items-center gap-0.5 px-4 py-2 rounded-2xl transition-all duration-200 min-w-[56px]"
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 rounded-2xl"
                    style={{ background: 'rgba(124, 92, 252, 0.15)' }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <motion.div
                  animate={{ scale: isActive ? 1.1 : 1, y: isActive ? -1 : 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                >
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.5 : 1.8}
                    style={{ color: isActive ? '#7C5CFC' : '#4A4A65' }}
                  />
                </motion.div>
                <span
                  className="text-[10px] font-medium relative z-10"
                  style={{ color: isActive ? '#7C5CFC' : '#4A4A65' }}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
