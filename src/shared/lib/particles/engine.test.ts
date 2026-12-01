import { describe, expect, it } from 'vitest';
import {
  clampDevicePixelRatio,
  createParticleField,
  explodeParticles,
  type Point2D,
  reassignParticleTargets,
  resizeParticleField,
  stepParticles,
} from './engine';

describe('clampDevicePixelRatio', () => {
  it('caps values > 2 to 2 and normalizes non-positive or non-finite values to 1', () => {
    expect(clampDevicePixelRatio(3)).toBe(2);
    expect(clampDevicePixelRatio(2.5)).toBe(2);
    expect(clampDevicePixelRatio(2)).toBe(2);
    expect(clampDevicePixelRatio(1.5)).toBe(1.5);
    expect(clampDevicePixelRatio(1)).toBe(1);
    expect(clampDevicePixelRatio(0)).toBe(1);
    expect(clampDevicePixelRatio(-2)).toBe(1);
    expect(clampDevicePixelRatio(Number.NaN)).toBe(1);
    expect(clampDevicePixelRatio(Number.POSITIVE_INFINITY)).toBe(1);
  });
});

describe('createParticleField', () => {
  it('handles empty or invalid target arrays safely without NaN or Infinity', () => {
    const emptyField = createParticleField([], 40);

    expect(emptyField).toHaveLength(40);
    for (const particle of emptyField) {
      expect(Number.isFinite(particle.x)).toBe(true);
      expect(Number.isFinite(particle.y)).toBe(true);
      expect(Number.isFinite(particle.vx)).toBe(true);
      expect(Number.isFinite(particle.vy)).toBe(true);
      expect(Number.isFinite(particle.tx)).toBe(true);
      expect(Number.isFinite(particle.ty)).toBe(true);
    }

    expect(createParticleField([], 0)).toEqual([]);
    expect(createParticleField([], -5)).toEqual([]);
  });

  it('distributes particles across valid targets deterministically', () => {
    const targets: Point2D[] = [
      { x: 20, y: 30, tone: 'accent' },
      { x: 80, y: 90, tone: 'ink' },
    ];
    const field = createParticleField(targets, 12);

    expect(field).toHaveLength(12);
    for (const particle of field) {
      expect(Number.isFinite(particle.x)).toBe(true);
      expect(Number.isFinite(particle.y)).toBe(true);
      expect([20, 80]).toContain(particle.tx);
      expect([30, 90]).toContain(particle.ty);
    }
  });
});

describe('reassignParticleTargets', () => {
  it('preserves particle count and finite targets across rapid switches of varying lengths', () => {
    const initialTargets: Point2D[] = Array.from({ length: 20 }, (_, i) => ({
      x: i * 10,
      y: i * 5,
      tone: 'accent',
    }));
    const particles = createParticleField(initialTargets, 32);

    const smallTargets: Point2D[] = [
      { x: 100, y: 120, tone: 'ink' },
      { x: 160, y: 180, tone: 'accent' },
    ];
    const afterSmall = reassignParticleTargets(particles, smallTargets);
    expect(afterSmall).toHaveLength(32);

    const largeTargets: Point2D[] = Array.from({ length: 120 }, (_, i) => ({
      x: 50 + i,
      y: 60 + i,
      tone: i % 2 === 0 ? 'accent' : 'ink',
    }));
    const afterLarge = reassignParticleTargets(afterSmall, largeTargets);
    expect(afterLarge).toHaveLength(32);

    for (const particle of afterLarge) {
      expect(Number.isFinite(particle.tx)).toBe(true);
      expect(Number.isFinite(particle.ty)).toBe(true);
    }

    const afterEmpty = reassignParticleTargets(afterLarge, []);
    expect(afterEmpty).toHaveLength(32);
    for (const particle of afterEmpty) {
      expect(Number.isFinite(particle.tx)).toBe(true);
      expect(Number.isFinite(particle.ty)).toBe(true);
    }
  });
});

describe('stepParticles', () => {
  it('repels particles inside active pointer radius even when coincident with pointer', () => {
    const targets: Point2D[] = [
      { x: 100, y: 100, tone: 'accent' },
      { x: 120, y: 100, tone: 'accent' },
      { x: 300, y: 300, tone: 'ink' },
    ];
    const particles = createParticleField(targets, 3).map((p, index) => ({
      ...p,
      x: targets[index].x,
      y: targets[index].y,
      tx: targets[index].x,
      ty: targets[index].y,
      vx: 0,
      vy: 0,
    }));

    for (let i = 0; i < 12; i += 1) {
      stepParticles(particles, { x: 100, y: 100, active: true, radius: 80 }, 1 / 60);
    }

    const dist0 = Math.hypot(particles[0].x - 100, particles[0].y - 100);
    const dist1 = Math.hypot(particles[1].x - 100, particles[1].y - 100);
    const dist2 = Math.hypot(particles[2].x - 300, particles[2].y - 300);

    expect(Number.isFinite(dist0)).toBe(true);
    expect(dist0).toBeGreaterThan(2);
    expect(dist1).toBeGreaterThan(21);
    expect(dist2).toBeLessThan(0.5);
  });

  it('converges displaced particles back toward targets when pointer leaves', () => {
    const particles = createParticleField([{ x: 150, y: 150 }], 2).map((p) => ({
      ...p,
      x: 210,
      y: 90,
      tx: 150,
      ty: 150,
      vx: 25,
      vy: -25,
    }));

    const initialDistance = Math.hypot(particles[0].x - 150, particles[0].y - 150);

    for (let i = 0; i < 120; i += 1) {
      stepParticles(particles, { x: 0, y: 0, active: false }, 1 / 60);
    }

    const finalDistance = Math.hypot(particles[0].x - 150, particles[0].y - 150);
    expect(finalDistance).toBeLessThan(initialDistance * 0.1);
    expect(finalDistance).toBeLessThan(3);
  });

  it('clamps unstable large or non-finite dt without exploding to NaN or Infinity', () => {
    const particles = createParticleField([{ x: 100, y: 100 }], 2).map((p) => ({
      ...p,
      x: 140,
      y: 120,
      tx: 100,
      ty: 100,
    }));

    stepParticles(particles, { x: 130, y: 120, active: true }, 999);
    stepParticles(particles, { x: 130, y: 120, active: true }, Number.POSITIVE_INFINITY);
    stepParticles(particles, { x: 130, y: 120, active: true }, -5);
    stepParticles(particles, { x: 130, y: 120, active: true }, Number.NaN);

    for (const particle of particles) {
      expect(Number.isFinite(particle.x)).toBe(true);
      expect(Number.isFinite(particle.y)).toBe(true);
      expect(Number.isFinite(particle.vx)).toBe(true);
      expect(Number.isFinite(particle.vy)).toBe(true);
      expect(Math.abs(particle.x)).toBeLessThan(500);
      expect(Math.abs(particle.y)).toBeLessThan(500);
    }
  });

  it('scales spring convergence cleanly with speedMultiplier without instability', () => {
    const slow = createParticleField([{ x: 100, y: 100 }], 1).map((p) => ({
      ...p,
      x: 200,
      y: 100,
      tx: 100,
      ty: 100,
      vx: 0,
      vy: 0,
    }));
    const fast = slow.map((p) => ({ ...p }));

    for (let i = 0; i < 10; i += 1) {
      stepParticles(slow, { x: 0, y: 0, active: false }, 1 / 60, { speedMultiplier: 0.4 });
      stepParticles(fast, { x: 0, y: 0, active: false }, 1 / 60, { speedMultiplier: 3 });
    }

    expect(Math.abs(fast[0].x - 100)).toBeLessThan(Math.abs(slow[0].x - 100));
    expect(Number.isFinite(fast[0].x)).toBe(true);
  });
});

describe('explodeParticles & resizeParticleField', () => {
  it('applies radial outward velocity impulse from click coordinates', () => {
    const particles = createParticleField([{ x: 150, y: 100 }], 2).map((p, index) => ({
      ...p,
      x: 150 + index * 20,
      y: 100,
      vx: 0,
      vy: 0,
    }));

    explodeParticles(particles, 100, 100, 0.8);
    expect(particles[0].vx).toBeGreaterThan(100);
    expect(particles[1].vx).toBeGreaterThan(100);
    expect(particles[0].vx).toBeGreaterThan(particles[1].vx * 0.7);
  });

  it('grows and shrinks particle fields up to 10x while preserving existing particle positions', () => {
    const targets: Point2D[] = Array.from({ length: 100 }, (_, i) => ({
      x: 20 + i,
      y: 40 + i,
      tone: 'accent',
    }));
    const base = createParticleField(targets, 540).map((p, idx) => ({
      ...p,
      x: 300 + idx * 0.1,
    }));

    const expanded = resizeParticleField(base, targets, 5400);
    expect(expanded).toHaveLength(5400);
    expect(expanded[0].x).toBe(base[0].x);
    expect(expanded[539].x).toBe(base[539].x);

    const shrunk = resizeParticleField(expanded, targets, 540);
    expect(shrunk).toHaveLength(540);
    expect(shrunk[0].x).toBe(base[0].x);
  });
});
