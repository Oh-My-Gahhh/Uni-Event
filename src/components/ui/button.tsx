import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold ring-offset-background transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-glow hover:from-brand-700 hover:to-brand-600',
        gold:
          'bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 text-brand-900 shadow-gold hover:brightness-105',
        secondary:
          'bg-brand-100 text-brand-800 hover:bg-brand-200/80 dark:bg-brand-500/20 dark:text-brand-200 dark:hover:bg-brand-500/30',
        outline:
          'border-2 border-brand-200 bg-white text-brand-800 hover:bg-brand-50 hover:border-brand-300 dark:border-brand-500/35 dark:bg-[#20173D] dark:text-brand-100 dark:hover:bg-[#2B1F50]',
        ghost:
          'text-foreground/80 hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-brand-500/15 dark:hover:text-brand-200',
        emerald:
          'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md hover:from-emerald-600 hover:to-teal-600',
        destructive:
          'bg-rose-500 text-white hover:bg-rose-600 shadow-sm',
        glass:
          'bg-white/15 text-white border border-white/25 backdrop-blur-md hover:bg-white/25',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8.5 px-3 py-1.5 text-xs rounded-lg',
        lg: 'h-12 px-6 py-3 text-base rounded-2xl',
        xl: 'h-14 px-8 text-base rounded-2xl font-bold',
        icon: 'h-10 w-10 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  )
);
Button.displayName = 'Button';

export { Button, buttonVariants };
