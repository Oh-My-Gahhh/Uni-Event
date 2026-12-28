import { useEffect, useState } from 'react';
import { Timer, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export function FocusTimer() {
  const [open, setOpen] = useState(false);
  const [end, setEnd] = useState(0);
  const [left, setLeft] = useState(25 * 60);

  useEffect(() => {
    if (!end) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (!s) {
        setEnd(0);
        setLeft(25 * 60);
        useAppStore.getState().fireConfetti();
        useAppStore.getState().addXpAndCoins(25, 5, 'Focus session complete');
      }
    }, 500);
    return () => clearInterval(id);
  }, [end]);

  return (
    <div className="fixed bottom-20 left-4 z-50">
      {open && (
        <div className="rise mb-2 rounded-2xl border border-brand-100 bg-white p-4 text-center text-slate-900 shadow-2xl dark:border-brand-500/25 dark:bg-[#17102E] dark:text-brand-50">
          <p className="text-3xl font-bold tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
          <button onClick={() => { if (end) { setEnd(0); setLeft(25 * 60); } else setEnd(Date.now() + left * 1000); }} className="mt-2 rounded-xl bg-brand-600 px-4 py-2 text-sm text-white">{end ? 'Reset' : 'Start focus'}</button>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">25 minutes earns 25 XP</p>
        </div>
      )}
      <button onClick={() => setOpen(!open)} title="Focus timer" aria-label="Focus timer" className="rounded-full bg-brand-600 p-3 text-white shadow-lg">{open ? <X size={18} /> : <Timer size={18} />}</button>
    </div>
  );
}
