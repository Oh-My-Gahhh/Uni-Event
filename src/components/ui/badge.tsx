import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-brand-100 text-brand-700',
        solid: 'border-transparent bg-brand-600 text-white',
        gold: 'border-amber-200 bg-amber-100 text-amber-800',
        emerald: 'border-emerald-200 bg-emerald-100 text-emerald-700',
        sky: 'border-sky-200 bg-sky-100 text-sky-700',
        rose: 'border-rose-200 bg-rose-100 text-rose-700',
        outline: 'border-brand-200 text-brand-700 bg-white',
        glass: 'border-white/25 bg-white/15 text-white backdrop-blur-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
