import { describe, expect, it } from 'vitest';
import { computeHpaDecision } from './hpa';

describe('computeHpaDecision', () => {
  it('scales up when CPU exceeds target beyond tolerance', () => {
    const decision = computeHpaDecision({
      currentReplicas: 2,
      minReplicas: 1,
      maxReplicas: 10,
      targetCpuPercent: 60,
      trafficRps: 240,
      rpsPerPodAt100Pct: 120,
    });
    expect(decision.cpuUtilizationPercent).toBe(100);
    expect(decision.desiredReplicas).toBeGreaterThan(2);
  });

  it('clamps desired replicas to maxReplicas ceiling', () => {
    const decision = computeHpaDecision({
      currentReplicas: 5,
      minReplicas: 1,
      maxReplicas: 6,
      targetCpuPercent: 50,
      trafficRps: 2000,
      rpsPerPodAt100Pct: 100,
    });
    expect(decision.desiredReplicas).toBe(6);
  });

  it('respects minReplicas floor on low load', () => {
    const decision = computeHpaDecision({
      currentReplicas: 2,
      minReplicas: 1,
      maxReplicas: 10,
      targetCpuPercent: 60,
      trafficRps: 10,
      rpsPerPodAt100Pct: 120,
    });
    expect(decision.desiredReplicas).toBe(1);
  });
});
