import { describe, expect, it } from 'vitest';
import { solveForwardKinematics } from './kinematics';

describe('solveForwardKinematics', () => {
  it('computes straight-right reach along +X axis at zero angles', () => {
    const res = solveForwardKinematics([0, 0, 0], [100, 50, 25]);
    expect(res.endEffector.x).toBeCloseTo(175, 4);
    expect(res.endEffector.y).toBeCloseTo(0, 4);
    expect(res.reach).toBeCloseTo(175, 4);
    expect(res.maxReach).toBe(175);
  });

  it('computes straight-up reach along +Y axis at [90, 0, 0]', () => {
    const res = solveForwardKinematics([90, 0, 0], [100, 50, 25]);
    expect(res.endEffector.x).toBeCloseTo(0, 4);
    expect(res.endEffector.y).toBeCloseTo(175, 4);
  });

  it('computes elbow bend correctly at [0, 90, 0]', () => {
    const res = solveForwardKinematics([0, 90, 0], [100, 60, 0]);
    expect(res.endEffector.x).toBeCloseTo(100, 4);
    expect(res.endEffector.y).toBeCloseTo(60, 4);
  });
});
