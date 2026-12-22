export interface HpaParams {
  currentReplicas: number;
  minReplicas: number;
  maxReplicas: number;
  targetCpuPercent: number;
  trafficRps: number;
  rpsPerPodAt100Pct: number;
}

export interface HpaTickResult {
  cpuUtilizationPercent: number;
  desiredReplicas: number;
  reason: string;
}

/**
 * Mirrors the standard Kubernetes HorizontalPodAutoscaler reconciliation formula:
 * desiredReplicas = ceil(currentReplicas * (currentMetricValue / desiredMetricValue))
 */
export function computeHpaDecision(params: HpaParams): HpaTickResult {
  const safeReplicas = Math.max(1, params.currentReplicas);
  const rawCpu = (params.trafficRps / (safeReplicas * params.rpsPerPodAt100Pct)) * 100;
  const cpuUtilizationPercent = Math.min(100, Math.max(2, Math.round(rawCpu)));

  const ratio = cpuUtilizationPercent / params.targetCpuPercent;

  // Tolerance band mirrors Kubernetes default 10% tolerance
  if (Math.abs(1 - ratio) <= 0.1) {
    return {
      cpuUtilizationPercent,
      desiredReplicas: safeReplicas,
      reason: `Within 10% tolerance around ${params.targetCpuPercent}% target.`,
    };
  }

  const rawDesired = Math.ceil(safeReplicas * ratio);
  const clamped = Math.min(params.maxReplicas, Math.max(params.minReplicas, rawDesired));

  let reason = 'Replica count matches current demand.';
  if (clamped > safeReplicas) {
    reason = `Scaling up (${safeReplicas} → ${clamped}): CPU ${cpuUtilizationPercent}% exceeds ${params.targetCpuPercent}% target.`;
  } else if (clamped < safeReplicas) {
    reason = `Scaling down (${safeReplicas} → ${clamped}): CPU ${cpuUtilizationPercent}% below ${params.targetCpuPercent}% target.`;
  } else if (rawDesired > params.maxReplicas) {
    reason = `At maxReplicas (${params.maxReplicas}) ceiling.`;
  } else if (rawDesired < params.minReplicas) {
    reason = `Holding at minReplicas (${params.minReplicas}) floor.`;
  }

  return {
    cpuUtilizationPercent,
    desiredReplicas: clamped,
    reason,
  };
}
