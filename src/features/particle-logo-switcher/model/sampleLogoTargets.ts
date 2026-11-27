import type { CanvasLogoSpec } from '@/entities/tech-stack';
import type { Particle, Point2D } from '@/shared/lib/particles';

export interface CanvasThemeColors {
  accent: string;
  ink: string;
}

const DEFAULT_COLORS: CanvasThemeColors = {
  accent: '#1d4ed8',
  ink: '#0b0f19',
};

/** Reads current CSS theme colors so canvas particles immediately match Light/Dark mode. */
export function readCanvasThemeColors(): CanvasThemeColors {
  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') {
    return DEFAULT_COLORS;
  }

  const styles = getComputedStyle(document.documentElement);
  const accent =
    styles.getPropertyValue('--color-accent').trim() ||
    styles.getPropertyValue('--palette-accent').trim() ||
    DEFAULT_COLORS.accent;
  const ink =
    styles.getPropertyValue('--color-ink').trim() ||
    styles.getPropertyValue('--palette-ink').trim() ||
    DEFAULT_COLORS.ink;

  return { accent, ink };
}

/**
 * Rasterizes vector paths of a tech logo onto a temporary offscreen canvas and extracts
 * evenly distributed particle target points scaled within `(width, height)`.
 */
export function sampleLogoTargets(
  logo: CanvasLogoSpec,
  width: number,
  height: number,
  maxPoints = 600,
): Point2D[] {
  if (
    width <= 0 ||
    height <= 0 ||
    typeof document === 'undefined' ||
    typeof Path2D !== 'function'
  ) {
    return [];
  }

  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const offscreen = document.createElement('canvas');
  offscreen.width = w;
  offscreen.height = h;

  const ctx = offscreen.getContext('2d');
  if (!ctx) {
    return [];
  }

  const parts = logo.viewBox.trim().split(/\s+/).map(Number);
  const vbWidth = parts[2] > 0 ? parts[2] : 100;
  const vbHeight = parts[3] > 0 ? parts[3] : 100;
  const targetSize = Math.min(w, h) * 0.68;
  const scale = targetSize / Math.max(vbWidth, vbHeight);
  const offsetX = (w - vbWidth * scale) * 0.5;
  const offsetY = (h - vbHeight * scale) * 0.5;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  for (const path of logo.paths) {
    const vectorPath = new Path2D(path.d);
    const channelColor = path.tone === 'accent' ? 'rgb(255, 0, 0)' : 'rgb(0, 255, 0)';

    if (path.mode === 'fill') {
      ctx.fillStyle = channelColor;
      ctx.fill(vectorPath, path.fillRule ?? 'nonzero');
    } else {
      ctx.strokeStyle = channelColor;
      ctx.lineWidth = path.strokeWidth ?? 5;
      ctx.lineCap = 'square';
      ctx.lineJoin = 'miter';
      ctx.stroke(vectorPath);
    }
  }

  ctx.restore();

  const imageData = ctx.getImageData(0, 0, w, h).data;
  const stride = Math.max(3, Math.floor(Math.min(w, h) / 56));
  const sampled: Point2D[] = [];

  for (let y = 0; y < h; y += stride) {
    for (let x = 0; x < w; x += stride) {
      const idx = (y * w + x) * 4;
      if (imageData[idx + 3] >= 120) {
        sampled.push({
          x,
          y,
          tone: imageData[idx] >= imageData[idx + 1] ? 'accent' : 'ink',
        });
      }
    }
  }

  if (sampled.length <= maxPoints) {
    return sampled;
  }

  return Array.from({ length: maxPoints }, (_, index) => {
    const mapped = Math.min(sampled.length - 1, Math.floor((index * sampled.length) / maxPoints));
    return sampled[mapped];
  });
}

/** Draws all particles onto the 2D context grouped by tone for minimal state switches. */
export function renderParticlesFrame(
  ctx: CanvasRenderingContext2D,
  particles: readonly Particle[],
  width: number,
  height: number,
  colors: CanvasThemeColors,
): void {
  if (width <= 0 || height <= 0) {
    return;
  }

  ctx.clearRect(0, 0, width, height);

  for (const tone of ['accent', 'ink'] as const) {
    ctx.fillStyle = tone === 'accent' ? colors.accent : colors.ink;
    for (let index = 0; index < particles.length; index += 1) {
      const particle = particles[index];
      if (particle.tone !== tone) {
        continue;
      }
      ctx.globalAlpha = particle.alpha;
      const half = particle.size * 0.5;
      ctx.fillRect(particle.x - half, particle.y - half, particle.size, particle.size);
    }
  }

  ctx.globalAlpha = 1;
}
