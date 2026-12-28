import { CheckCircle2, Info, Sparkles, AlertTriangle, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 right-4 z-[90] flex flex-col gap-2.5 md:bottom-6 md:right-6">
      {toasts.map((t) => {
        const iconMap = {
          success: <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />,
          xp: <Sparkles className="h-5 w-5 text-amber-500 shrink-0" />,
          info: <Info className="h-5 w-5 text-brand-500 shrink-0" />,
          warning: <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />,
        };
        const borderMap = {
          success: 'border-emerald-200 dark:border-emerald-500/35',
          xp: 'border-amber-200 bg-gradient-to-r from-white to-amber-50 dark:border-amber-500/35 dark:from-[#1B1334] dark:to-amber-950/50',
          info: 'border-brand-200 dark:border-brand-500/35',
          warning: 'border-rose-200 dark:border-rose-500/35',
        };

        return (
          <div
            key={t.id}
            className={cn(
              'flex min-w-[260px] max-w-sm items-start gap-3 rounded-2xl border bg-white p-3.5 shadow-xl animate-pop-in dark:bg-[#1B1334]',
              borderMap[t.tone]
            )}
          >
            {iconMap[t.tone]}
            <div className="flex-1">
              <p className="text-sm font-bold text-foreground">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs text-muted-foreground">{t.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-muted-foreground/70 hover:text-foreground"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
