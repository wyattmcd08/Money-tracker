"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useState } from "react";
import { useStore } from "@/lib/store";
import BottomNav from "./BottomNav";
import Sheet from "./Sheet";
import TransactionForm from "./TransactionForm";

const QuickAddContext = createContext<{ openAdd: () => void }>({ openAdd: () => {} });
export const useQuickAdd = () => useContext(QuickAddContext);

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [addOpen, setAddOpen] = useState(false);
  const { addTransaction } = useStore();
  const pathname = usePathname();
  const openAdd = useCallback(() => setAddOpen(true), []);

  return (
    <QuickAddContext.Provider value={{ openAdd }}>
      <div className="mx-auto min-h-dvh max-w-lg px-5 pt-safe">
        <main className="pb-36 pt-4">{children}</main>
      </div>

      {/* Floating action button */}
      <motion.button
        key={pathname}
        onClick={openAdd}
        aria-label="Add transaction"
        initial={{ scale: 0, rotate: -45 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.15 }}
        whileTap={{ scale: 0.88 }}
        className="fixed bottom-[5.5rem] right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-accent text-black/85 shadow-xl shadow-accent/30 sm:right-[calc(50%-15rem)]"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <Plus size={26} strokeWidth={2.6} />
      </motion.button>

      <BottomNav />

      <Sheet open={addOpen} onClose={() => setAddOpen(false)} title="New transaction">
        <TransactionForm
          key={String(addOpen)}
          onSubmit={(tx) => {
            addTransaction(tx);
            setAddOpen(false);
          }}
        />
      </Sheet>
    </QuickAddContext.Provider>
  );
}
