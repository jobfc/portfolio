export interface JointPoint {
  x: number;
  y: number;
  angleDeg: number;
}

export interface KinematicsResult {
  joints: JointPoint[];
  endEffector: { x: number; y: number };
  reach: number;
  maxReach: number;
}

export const DEFAULT_LINK_LENGTHS = [92, 74, 52] as const;

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes planar 3-link forward kinematics in Cartesian coordinates (+y is up).
 */
export function solveForwardKinematics(
  anglesDeg: [number, number, number],
  lengths: readonly [number, number, number] = DEFAULT_LINK_LENGTHS,
): KinematicsResult {
  let x = 0;
  let y = 0;
  let cumulativeDeg = 0;

  const joints: JointPoint[] = [{ x: 0, y: 0, angleDeg: 0 }];

  for (let i = 0; i < 3; i++) {
    cumulativeDeg += anglesDeg[i];
    const rad = degToRad(cumulativeDeg);
    x += lengths[i] * Math.cos(rad);
    y += lengths[i] * Math.sin(rad);
    joints.push({ x, y, angleDeg: cumulativeDeg });
  }

  const reach = Math.hypot(x, y);
  const maxReach = lengths[0] + lengths[1] + lengths[2];

  return {
    joints,
    endEffector: { x, y },
    reach,
    maxReach,
  };
}
