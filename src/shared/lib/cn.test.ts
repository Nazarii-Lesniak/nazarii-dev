import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn and globals.css constraints', () => {
  it('merges conflicting Tailwind classes cleanly', () => {
    expect(cn('px-2 border', 'px-4')).toBe('border px-4');
  });

  it('keeps globals.css free of custom typography/component utility classes and enforces 0px radius and scrollbar-gutter', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/app/globals.css'), 'utf8');
    expect(css).toContain('scrollbar-gutter: stable');
    expect(css).toContain('color-scheme: light dark');
    expect(css).toContain('--radius: 0px');
    expect(css).not.toMatch(/^\.(heading|title|card|btn|text-body)/m);
  });
});
