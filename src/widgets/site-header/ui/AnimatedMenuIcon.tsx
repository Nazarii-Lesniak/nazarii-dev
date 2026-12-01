import { cn } from '@/shared/lib/cn';

export interface AnimatedMenuIconProps {
  open: boolean;
  className?: string;
}

const BAR_CLASS =
  'absolute left-0 h-[1.75px] w-4 rounded-full bg-current transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

export function AnimatedMenuIcon({ open, className }: AnimatedMenuIconProps) {
  return (
    <span
      aria-hidden="true"
      data-open={open}
      className={cn('relative inline-flex size-4 items-center justify-center', className)}
    >
      <span className={cn(BAR_CLASS, open ? 'translate-y-0 rotate-45' : '-translate-y-[5px]')} />
      <span className={cn(BAR_CLASS, open ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100')} />
      <span className={cn(BAR_CLASS, open ? 'translate-y-0 -rotate-45' : 'translate-y-[5px]')} />
    </span>
  );
}
