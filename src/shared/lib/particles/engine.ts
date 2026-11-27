export type ParticleTone = 'accent' | 'ink';

export interface Point2D {
  x: number;
  y: number;
  tone?: ParticleTone;
}

export interface PointerState {
  x: number;
  y: number;
  active: boolean;
  radius?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  alpha: number;
  tone: ParticleTone;
}

export interface FieldBounds {
  width: number;
  height: number;
}

const MAX_DPR = 2;
const MAX_STEP_DT = 0.05;
const SPRING_STIFFNESS = 32;
const VELOCITY_DAMPING = 8;
const DEFAULT_POINTER_RADIUS = 88;
const POINTER_REPULSION = 2800;
const GOLDEN_ANGLE = 2.399963229728653;

function sanitizeFinite(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

function filterValidTargets(targets: readonly Point2D[]): Point2D[] {
  return targets.filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
}

function buildFallbackTargets(count: number, bounds?: FieldBounds): Point2D[] {
  const width = bounds && Number.isFinite(bounds.width) && bounds.width > 0 ? bounds.width : 320;
  const height =
    bounds && Number.isFinite(bounds.height) && bounds.height > 0 ? bounds.height : 320;
  const cx = width * 0.5;
  const cy = height * 0.5;
  const maxRadius = Math.min(width, height) * 0.25;

  return Array.from({ length: count }, (_, index) => {
    const ratio = count > 1 ? index / (count - 1) : 0;
    const radius = Math.sqrt(ratio) * maxRadius;
    const angle = index * GOLDEN_ANGLE;
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      tone: index % 3 === 0 ? 'ink' : 'accent',
    };
  });
}

function pickEvenly<T>(items: readonly T[], index: number, total: number): T {
  const mappedIndex = Math.min(items.length - 1, Math.floor((index * items.length) / total));
  return items[mappedIndex];
}

/** Clamps devicePixelRatio into [1, 2] and normalizes invalid/non-positive values to 1. */
export function clampDevicePixelRatio(dpr: number): number {
  if (!Number.isFinite(dpr) || dpr <= 0) {
    return 1;
  }
  return Math.min(MAX_DPR, dpr);
}

/**
 * Initializes a deterministic particle field distributed across sampled target coordinates,
 * falling back gracefully when targets are empty or non-finite.
 */
export function createParticleField(
  targets: readonly Point2D[],
  count: number,
  bounds?: FieldBounds,
): Particle[] {
  if (!Number.isFinite(count) || count <= 0) {
    return [];
  }

  const total = Math.floor(count);
  const validTargets = filterValidTargets(targets);
  const resolvedTargets =
    validTargets.length > 0 ? validTargets : buildFallbackTargets(total, bounds);

  return Array.from({ length: total }, (_, index) => {
    const target = pickEvenly(resolvedTargets, index, total);
    const jitterAngle = index * GOLDEN_ANGLE;
    const jitterDist = (index % 5) * 2.5;
    return {
      x: target.x + Math.cos(jitterAngle) * jitterDist,
      y: target.y + Math.sin(jitterAngle) * jitterDist,
      vx: 0,
      vy: 0,
      tx: target.x,
      ty: target.y,
      size: 1.5 + (index % 3) * 0.45,
      alpha: 0.72 + (index % 4) * 0.07,
      tone: target.tone ?? (index % 4 === 0 ? 'ink' : 'accent'),
    };
  });
}

/**
 * Morphs an existing particle field toward a new target set without resetting particle count
 * or live positions/velocities.
 */
export function reassignParticleTargets(
  particles: readonly Particle[],
  nextTargets: readonly Point2D[],
): Particle[] {
  if (particles.length === 0) {
    return [];
  }

  const validTargets = filterValidTargets(nextTargets);
  if (validTargets.length === 0) {
    return particles.map((particle) => ({
      ...particle,
      x: sanitizeFinite(particle.x),
      y: sanitizeFinite(particle.y),
      vx: sanitizeFinite(particle.vx),
      vy: sanitizeFinite(particle.vy),
      tx: sanitizeFinite(particle.tx, sanitizeFinite(particle.x)),
      ty: sanitizeFinite(particle.ty, sanitizeFinite(particle.y)),
    }));
  }

  return particles.map((particle, index) => {
    const next = pickEvenly(validTargets, index, particles.length);
    return {
      ...particle,
      x: sanitizeFinite(particle.x, next.x),
      y: sanitizeFinite(particle.y, next.y),
      vx: sanitizeFinite(particle.vx),
      vy: sanitizeFinite(particle.vy),
      tx: next.x,
      ty: next.y,
      tone: next.tone ?? particle.tone,
    };
  });
}

/**
 * Advances particle physics in place by a bounded time step (seconds) using a damped
 * spring toward target coordinates and radial pointer repulsion when active.
 */
export function stepParticles(
  particles: Particle[],
  pointer: PointerState,
  dt: number,
): Particle[] {
  if (!Number.isFinite(dt) || dt <= 0) {
    return particles;
  }

  const clampedDt = Math.min(dt, MAX_STEP_DT);
  const dampingFactor = Math.exp(-VELOCITY_DAMPING * clampedDt);
  const hasActivePointer =
    pointer.active && Number.isFinite(pointer.x) && Number.isFinite(pointer.y);
  const pointerRadius =
    pointer.radius && Number.isFinite(pointer.radius) && pointer.radius > 0
      ? pointer.radius
      : DEFAULT_POINTER_RADIUS;
  const pointerRadiusSq = pointerRadius * pointerRadius;

  for (let index = 0; index < particles.length; index += 1) {
    const particle = particles[index];
    const tx = sanitizeFinite(particle.tx);
    const ty = sanitizeFinite(particle.ty);
    const x = sanitizeFinite(particle.x, tx);
    const y = sanitizeFinite(particle.y, ty);
    let vx = sanitizeFinite(particle.vx);
    let vy = sanitizeFinite(particle.vy);

    let ax = (tx - x) * SPRING_STIFFNESS;
    let ay = (ty - y) * SPRING_STIFFNESS;

    if (hasActivePointer) {
      const rx = x - pointer.x;
      const ry = y - pointer.y;
      const distSq = rx * rx + ry * ry;

      if (distSq < pointerRadiusSq) {
        if (distSq < 0.0001) {
          const angle = index * GOLDEN_ANGLE;
          ax += Math.cos(angle) * POINTER_REPULSION;
          ay += Math.sin(angle) * POINTER_REPULSION;
        } else {
          const dist = Math.sqrt(distSq);
          const strength = (1 - dist / pointerRadius) * POINTER_REPULSION;
          ax += (rx / dist) * strength;
          ay += (ry / dist) * strength;
        }
      }
    }

    vx = (vx + ax * clampedDt) * dampingFactor;
    vy = (vy + ay * clampedDt) * dampingFactor;

    particle.x = x + vx * clampedDt;
    particle.y = y + vy * clampedDt;
    particle.vx = vx;
    particle.vy = vy;
    particle.tx = tx;
    particle.ty = ty;
  }

  return particles;
}
