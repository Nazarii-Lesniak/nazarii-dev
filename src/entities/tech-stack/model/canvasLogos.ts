export type CanvasLogoId = 'typescript' | 'react' | 'nextjs' | 'nodejs' | 'tailwind';

export interface CanvasLogoPath {
  d: string;
  mode: 'fill' | 'stroke';
  tone: 'accent' | 'ink';
  strokeWidth?: number;
  fillRule?: 'nonzero' | 'evenodd';
}

export interface CanvasLogoSpec {
  id: CanvasLogoId;
  label: string;
  shortLabel: string;
  viewBox: string;
  paths: readonly CanvasLogoPath[];
}

export const CANVAS_LOGOS: readonly CanvasLogoSpec[] = [
  {
    id: 'typescript',
    label: 'TypeScript',
    shortLabel: 'TS',
    viewBox: '0 0 100 100',
    paths: [
      {
        d: 'M 14 14 H 86 V 86 H 14 Z',
        mode: 'stroke',
        tone: 'ink',
        strokeWidth: 6,
      },
      {
        d: 'M 26 40 H 50 V 48 H 42 V 76 H 34 V 48 H 26 Z',
        mode: 'fill',
        tone: 'accent',
      },
      {
        d: 'M 54 40 H 78 V 48 H 62 V 54 H 78 V 76 H 54 V 68 H 70 V 62 H 54 Z',
        mode: 'fill',
        tone: 'accent',
      },
    ],
  },
  {
    id: 'react',
    label: 'React',
    shortLabel: 'React',
    viewBox: '0 0 100 100',
    paths: [
      {
        d: 'M 50 43 A 7 7 0 1 0 50 57 A 7 7 0 1 0 50 43 Z',
        mode: 'fill',
        tone: 'accent',
      },
      {
        d: 'M 10 50 A 40 15 0 1 0 90 50 A 40 15 0 1 0 10 50 Z',
        mode: 'stroke',
        tone: 'accent',
        strokeWidth: 4.5,
      },
      {
        d: 'M 30 15.36 A 40 15 60 1 0 70 84.64 A 40 15 60 1 0 30 15.36 Z',
        mode: 'stroke',
        tone: 'ink',
        strokeWidth: 4.5,
      },
      {
        d: 'M 30 84.64 A 40 15 -60 1 0 70 15.36 A 40 15 -60 1 0 30 84.64 Z',
        mode: 'stroke',
        tone: 'accent',
        strokeWidth: 4.5,
      },
    ],
  },
  {
    id: 'nextjs',
    label: 'Next.js',
    shortLabel: 'Next',
    viewBox: '0 0 100 100',
    paths: [
      {
        d: 'M 50 12 A 38 38 0 1 0 50 88 A 38 38 0 1 0 50 12 Z',
        mode: 'stroke',
        tone: 'ink',
        strokeWidth: 5.5,
      },
      {
        d: 'M 33 34 H 39 V 67 H 33 Z',
        mode: 'fill',
        tone: 'accent',
      },
      {
        d: 'M 33 34 H 40 L 75 78 L 70 82 Z',
        mode: 'fill',
        tone: 'accent',
      },
      {
        d: 'M 61 34 H 67 V 59 H 61 Z',
        mode: 'fill',
        tone: 'ink',
      },
    ],
  },
  {
    id: 'nodejs',
    label: 'Node.js',
    shortLabel: 'Node',
    viewBox: '0 0 100 100',
    paths: [
      {
        d: 'M 50 10 L 84.64 30 V 70 L 50 90 L 15.36 70 V 30 Z',
        mode: 'stroke',
        tone: 'accent',
        strokeWidth: 6,
      },
      {
        d: 'M 34 67 V 33 H 41 L 59 56 V 33 H 66 V 67 H 59 L 41 44 V 67 Z',
        mode: 'fill',
        tone: 'ink',
      },
    ],
  },
  {
    id: 'tailwind',
    label: 'Tailwind CSS',
    shortLabel: 'Tailwind',
    viewBox: '0 0 100 100',
    paths: [
      {
        d: 'M 50 25 C 38.8 25 31.8 30.6 29 41.8 C 33.2 36.2 38.1 34.1 43.7 35.5 C 46.9 36.3 49.2 38.6 51.7 41.2 C 55.8 45.3 60.5 50.2 71 50.2 C 82.2 50.2 89.2 44.6 92 33.4 C 87.8 39 82.9 41.1 77.3 39.7 C 74.1 38.9 71.8 36.6 69.3 34 C 65.2 29.9 60.5 25 50 25 Z',
        mode: 'fill',
        tone: 'accent',
      },
      {
        d: 'M 29 50.2 C 17.8 50.2 10.8 55.8 8 67 C 12.2 61.4 17.1 59.3 22.7 60.7 C 25.9 61.5 28.2 63.8 30.7 66.4 C 34.8 70.5 39.5 75.4 50 75.4 C 61.2 75.4 68.2 69.8 71 58.6 C 66.8 64.2 61.9 66.3 56.3 64.9 C 53.1 64.1 50.8 61.8 48.3 59.2 C 44.2 55.1 39.5 50.2 29 50.2 Z',
        mode: 'fill',
        tone: 'ink',
      },
    ],
  },
] as const;

export function getCanvasLogoById(id: CanvasLogoId): CanvasLogoSpec {
  return CANVAS_LOGOS.find((logo) => logo.id === id) ?? CANVAS_LOGOS[0];
}

export function getNextCanvasLogoId(currentId: CanvasLogoId): CanvasLogoId {
  const currentIndex = CANVAS_LOGOS.findIndex((logo) => logo.id === currentId);
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % CANVAS_LOGOS.length;
  return CANVAS_LOGOS[nextIndex].id;
}

export function getPrevCanvasLogoId(currentId: CanvasLogoId): CanvasLogoId {
  const currentIndex = CANVAS_LOGOS.findIndex((logo) => logo.id === currentId);
  const prevIndex =
    currentIndex === -1 ? 0 : (currentIndex - 1 + CANVAS_LOGOS.length) % CANVAS_LOGOS.length;
  return CANVAS_LOGOS[prevIndex].id;
}
