'use client';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

interface Props {
  onClick: () => void;
}

export default function FloatingActionButton({ onClick }: Props) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      whileHover={{ scale: 1.05 }}
      className="fixed right-5 z-40 w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl pulse-glow"
      style={{
        bottom: 'calc(96px + env(safe-area-inset-bottom, 0px))',
        background: 'linear-gradient(135deg, #7C5CFC, #5B8AF2)',
        boxShadow: '0 8px 32px rgba(124, 92, 252, 0.4)',
      }}
    >
      <Plus size={26} strokeWidth={2.5} color="white" />
    </motion.button>
  );
}
