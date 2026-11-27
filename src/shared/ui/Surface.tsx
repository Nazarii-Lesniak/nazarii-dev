import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

/** Style variants for 0px-radius, 1px-bordered structural surfaces. */
export const surfaceVariants = cva('rounded-none border border-hairline bg-surface', {
  variants: {
    variant: {
      default: '',
      interactive: 'transition-colors hover:border-hairline-strong hover:bg-surface-hover',
    },
    padding: {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    },
  },
  defaultVariants: {
    variant: 'default',
    padding: 'none',
  },
});

export interface SurfaceProps extends ComponentProps<'div'>, VariantProps<typeof surfaceVariants> {}

/** Sharp architectural container surface with 1px hairline border. */
export function Surface({ className, variant, padding, ...props }: SurfaceProps) {
  return <div className={cn(surfaceVariants({ variant, padding }), className)} {...props} />;
}
