'use client';

import type { TechStackItem } from '@/entities/tech-stack';
import { useCardTilt } from '@/shared/lib/useCardTilt';

export interface StackTileProps {
  item: TechStackItem;
}

export function StackTile({ item }: StackTileProps) {
  const { ref, handlePointerMove, resetTilt } = useCardTilt<HTMLLIElement>(6, 600);

  return (
    <li
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      className="group relative flex flex-col items-start gap-3 overflow-hidden rounded-none border border-hairline bg-surface p-4 transition-[transform,border-color,background-color] duration-150 ease-out will-change-transform hover:border-accent hover:bg-surface-hover motion-reduce:transform-none motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-[135%] skew-x-[-24deg] bg-gradient-to-r from-transparent via-ink/10 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-[135%] motion-reduce:hidden dark:via-white/15"
      />
      <div className="relative flex size-9 items-center justify-center rounded-none border border-hairline bg-canvas font-mono text-xs font-semibold tracking-wider text-ink uppercase transition-colors group-hover:border-accent group-hover:text-accent">
        {item.monogram}
      </div>
      <div className="relative flex flex-col gap-1">
        <span className="font-mono text-xs font-medium tracking-wider text-ink uppercase">
          {item.name}
        </span>
        {item.subtitle ? (
          <span className="font-mono text-[11px] leading-snug text-muted">{item.subtitle}</span>
        ) : null}
      </div>
    </li>
  );
}
