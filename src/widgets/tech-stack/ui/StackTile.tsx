import type { TechStackItem } from '@/entities/tech-stack';

export interface StackTileProps {
  item: TechStackItem;
}

/** Sharp 0px-radius 1px-bordered technology tile with monochrome monogram badge. */
export function StackTile({ item }: StackTileProps) {
  return (
    <li className="group flex flex-col items-start gap-3 rounded-none border border-hairline bg-surface p-4 transition-transform duration-150 hover:-translate-y-0.5 hover:border-accent hover:bg-surface-hover active:translate-y-px motion-reduce:transform-none motion-reduce:transition-none">
      <div className="flex size-9 items-center justify-center rounded-none border border-hairline bg-canvas font-mono text-xs font-semibold tracking-wider text-ink uppercase group-hover:border-accent group-hover:bg-accent-tint group-hover:text-accent group-hover:shadow-[0_0_16px_var(--palette-accent-tint)]">
        {item.monogram}
      </div>
      <div className="flex flex-col gap-1">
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
