import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

/** Style variants for 0px-radius, 1px-bordered metadata badges. */
export const badgeVariants = cva(
  'inline-flex items-center rounded-none border px-2 py-0.5 font-mono text-xs tracking-wide uppercase',
  {
    variants: {
      variant: {
        neutral: 'border-hairline bg-surface text-muted',
        accent: 'border-accent/40 bg-accent-tint text-accent',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {}

/** Monospace sharp-bordered badge primitive. */
export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
