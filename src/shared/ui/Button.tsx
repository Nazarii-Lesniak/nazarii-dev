import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 rounded-none border',
    'font-mono text-xs font-medium tracking-wider uppercase',
    'transition-colors select-none cursor-pointer',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    'disabled:pointer-events-none disabled:opacity-50',
  ],
  {
    variants: {
      variant: {
        primary:
          'border-accent bg-accent text-on-accent enabled:hover:border-accent-hover enabled:hover:bg-accent-hover',
        outline:
          'border-hairline bg-surface text-ink enabled:hover:border-hairline-strong enabled:hover:bg-surface-hover',
        ghost:
          'border-transparent bg-transparent text-muted enabled:hover:border-hairline enabled:hover:bg-surface-hover enabled:hover:text-ink',
      },
      size: {
        sm: 'min-h-8 px-3 py-1.5',
        md: 'min-h-10 px-4 py-2',
        icon: 'size-9 p-0',
      },
      trace: {
        true: 'hover-trace',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'primary',
        trace: true,
        className: 'hover-trace-primary',
      },
    ],
    defaultVariants: {
      variant: 'outline',
      size: 'md',
      trace: false,
    },
  },
);

export interface ButtonProps
  extends ComponentProps<'button'>,
    VariantProps<typeof buttonVariants> {}

export function Button({
  className,
  variant,
  size,
  trace,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size, trace }), className)}
      {...props}
    />
  );
}
