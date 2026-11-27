'use client';

import { useTranslations } from 'next-intl';
import { type KeyboardEvent, useId, useRef, useState } from 'react';
import { STACK_CATEGORIES, type TechStackCategoryId } from '@/entities/tech-stack';
import { cn } from '@/shared/lib/cn';
import { StackTile } from './StackTile';

/** Accessible tabbed technical stack showcase with keyboard roving focus and SSR initial panel. */
export function TechStackSection() {
  const t = useTranslations('stack');
  const baseId = useId();
  const [activeId, setActiveId] = useState<TechStackCategoryId>('frontend');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectTabAtIndex = (index: number, shouldFocus: boolean) => {
    const category = STACK_CATEGORIES[index];
    if (!category) return;

    setActiveId(category.id);
    const targetTab = tabRefs.current[index];
    if (shouldFocus) {
      targetTab?.focus();
    }
    targetTab?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const count = STACK_CATEGORIES.length;
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % count;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    selectTabAtIndex(nextIndex, true);
  };

  return (
    <section id="stack" aria-labelledby="stack-heading" className="border-b border-hairline">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <h2
          id="stack-heading"
          className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
        >
          {t('sectionTitle')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          {t('sectionSubtitle')}
        </p>

        <div
          role="tablist"
          aria-labelledby="stack-heading"
          className="mt-8 flex flex-nowrap overflow-x-auto border-b border-hairline"
        >
          {STACK_CATEGORIES.map((category, index) => {
            const isSelected = category.id === activeId;
            const tabId = `${baseId}-tab-${category.id}`;
            const panelId = `${baseId}-panel-${category.id}`;
            return (
              <button
                key={category.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                id={tabId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={panelId}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectTabAtIndex(index, false)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={cn(
                  'relative shrink-0 cursor-pointer rounded-none px-4 py-3 font-mono text-xs font-medium tracking-wider whitespace-nowrap uppercase select-none',
                  'text-muted transition-colors hover:text-ink',
                  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
                  'aria-selected:text-accent forced-colors:aria-selected:text-[Highlight]',
                  "aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:bottom-0 aria-selected:after:border-b-2 aria-selected:after:border-accent aria-selected:after:content-[''] forced-colors:aria-selected:after:border-[Highlight]",
                )}
              >
                {t(`tabs.${category.id}`)}
              </button>
            );
          })}
        </div>

        {STACK_CATEGORIES.map((category) => {
          const isSelected = category.id === activeId;
          const tabId = `${baseId}-tab-${category.id}`;
          const panelId = `${baseId}-panel-${category.id}`;
          return (
            <div
              key={category.id}
              id={panelId}
              role="tabpanel"
              aria-labelledby={tabId}
              hidden={!isSelected}
              tabIndex={isSelected ? 0 : undefined}
              className="pt-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {category.items.map((item) => (
                  <StackTile key={item.id} item={item} />
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
