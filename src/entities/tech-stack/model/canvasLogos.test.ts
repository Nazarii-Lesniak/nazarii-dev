import { describe, expect, it } from 'vitest';
import {
  CANVAS_LOGOS,
  getCanvasLogoById,
  getNextCanvasLogoId,
  getPrevCanvasLogoId,
} from './canvasLogos';

describe('CANVAS_LOGOS catalog', () => {
  it('contains exactly the 5 approved logos with valid vector definitions and no postgresql', () => {
    const ids = CANVAS_LOGOS.map((logo) => logo.id);

    expect(ids).toEqual(['typescript', 'react', 'nextjs', 'nodejs', 'tailwind']);
    expect(ids).not.toContain('postgresql');

    for (const logo of CANVAS_LOGOS) {
      expect(logo.label.trim().length).toBeGreaterThan(0);
      expect(logo.shortLabel.trim().length).toBeGreaterThan(0);
      expect(logo.viewBox.trim().length).toBeGreaterThan(0);
      expect(logo.paths.length).toBeGreaterThan(0);
      for (const path of logo.paths) {
        expect(path.d.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('resolves and cycles logo identifiers cleanly across all 5 logos', () => {
    expect(getCanvasLogoById('react').label).toBe('React');
    expect(getNextCanvasLogoId('typescript')).toBe('react');
    expect(getNextCanvasLogoId('tailwind')).toBe('typescript');
    expect(getPrevCanvasLogoId('typescript')).toBe('tailwind');
    expect(getPrevCanvasLogoId('react')).toBe('typescript');
  });
});
