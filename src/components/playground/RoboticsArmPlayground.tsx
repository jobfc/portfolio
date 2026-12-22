import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { DEFAULT_LINK_LENGTHS, solveForwardKinematics } from '@/lib/kinematics';

const PRESETS: Array<{ label: string; angles: [number, number, number] }> = [
  { label: 'Home', angles: [55, -40, 20] },
  { label: 'Full Reach', angles: [15, 0, 0] },
  { label: 'Inspect', angles: [110, -95, -45] },
  { label: 'Overhead', angles: [85, 10, -15] },
];

export function RoboticsArmPlayground() {
  const [angles, setAngles] = useState<[number, number, number]>([55, -40, 20]);

  const fk = solveForwardKinematics(angles, DEFAULT_LINK_LENGTHS);
  const cx = 250;
  const cy = 270;

  const setJoint = (index: 0 | 1 | 2, value: number) => {
    setAngles((prev) => {
      const next: [number, number, number] = [...prev] as [number, number, number];
      next[index] = value;
      return next;
    });
  };

  return (
    <div className="border border-[#1a1a1f] bg-[#08080a]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a1a1f] px-5 py-4">
        <div>
          <span className="border border-[#3b82f6]/30 bg-[#3b82f6]/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#93c5fd]">
            Interactive Solver
          </span>
          <h3 className="mt-2 font-display text-lg font-medium text-white">
            3-DOF Planar Robotic Arm (Forward Kinematics)
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setAngles([55, -40, 20])}
          className="inline-flex items-center gap-1.5 border border-[#24242b] bg-[#0f0f12] px-3 py-1.5 font-mono text-[11px] text-[#a1a1aa] transition hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Pose
        </button>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="border border-[#1a1a1f] bg-[#050505] p-3">
            <svg
              viewBox="0 0 500 320"
              className="h-auto w-full"
              role="img"
              aria-label="3-link planar robotic arm visualization"
            >
              {/* Subtle reference grid */}
              <circle
                cx={cx}
                cy={cy}
                r={fk.maxReach}
                fill="none"
                stroke="#1a1a1f"
                strokeDasharray="4 4"
              />
              <circle cx={cx} cy={cy} r={fk.maxReach * 0.65} fill="none" stroke="#141418" />
              <line x1={20} y1={cy} x2={480} y2={cy} stroke="#1a1a1f" />
              <line x1={cx} y1={20} x2={cx} y2={305} stroke="#1a1a1f" />

              {/* Base mount */}
              <rect x={cx - 28} y={cy} width={56} height={12} fill="#141418" stroke="#32323c" />

              {/* Arm links */}
              {fk.joints.slice(0, -1).map((pt, i) => {
                const next = fk.joints[i + 1];
                return (
                  <line
                    key={i}
                    x1={cx + pt.x}
                    y1={cy - pt.y}
                    x2={cx + next.x}
                    y2={cy - next.y}
                    stroke={i === 0 ? '#e4e4e7' : i === 1 ? '#93c5fd' : '#3b82f6'}
                    strokeWidth={i === 0 ? 7 : i === 1 ? 5 : 4}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Joint markers */}
              {fk.joints.map((pt, i) => (
                <circle
                  key={i}
                  cx={cx + pt.x}
                  cy={cy - pt.y}
                  r={i === 3 ? 6 : 7}
                  fill={i === 3 ? '#3b82f6' : '#050505'}
                  stroke={i === 3 ? '#ffffff' : '#a1a1aa'}
                  strokeWidth={2}
                />
              ))}

              {/* End effector coordinate tag */}
              <text
                x={cx + fk.endEffector.x + 12}
                y={cy - fk.endEffector.y - 8}
                className="fill-[#93c5fd] font-mono text-[10px]"
              >
                ({fk.endEffector.x.toFixed(0)}, {fk.endEffector.y.toFixed(0)})
              </text>
            </svg>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 lg:col-span-2">
          <div className="space-y-4">
            {[
              { label: 'Joint 1 — Base (θ₁)', idx: 0 as const, min: 0, max: 180 },
              { label: 'Joint 2 — Elbow (θ₂)', idx: 1 as const, min: -135, max: 135 },
              { label: 'Joint 3 — Wrist (θ₃)', idx: 2 as const, min: -120, max: 120 },
            ].map((j) => (
              <div key={j.label}>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor={`joint-${j.idx}`} className="text-[#a1a1aa]">
                    {j.label}
                  </label>
                  <span className="font-mono text-white">{angles[j.idx]}°</span>
                </div>
                <input
                  id={`joint-${j.idx}`}
                  type="range"
                  min={j.min}
                  max={j.max}
                  value={angles[j.idx]}
                  onChange={(e) => setJoint(j.idx, Number(e.target.value))}
                  className="mt-2 w-full accent-[#3b82f6]"
                />
              </div>
            ))}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setAngles(p.angles)}
                  className="border border-[#24242b] bg-[#0f0f12] px-2.5 py-1 font-mono text-[10px] text-[#a1a1aa] transition hover:border-[#3b82f6]/50 hover:text-white"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-px border border-[#1a1a1f] bg-[#1a1a1f]">
            <div className="bg-[#050505] p-3">
              <span className="block font-mono text-[10px] uppercase text-[#71717a]">
                End Effector X
              </span>
              <span className="mt-1 block font-mono text-base text-white">
                {fk.endEffector.x.toFixed(1)} u
              </span>
            </div>
            <div className="bg-[#050505] p-3">
              <span className="block font-mono text-[10px] uppercase text-[#71717a]">
                End Effector Y
              </span>
              <span className="mt-1 block font-mono text-base text-white">
                {fk.endEffector.y.toFixed(1)} u
              </span>
            </div>
            <div className="bg-[#050505] p-3">
              <span className="block font-mono text-[10px] uppercase text-[#71717a]">
                Radial Reach
              </span>
              <span className="mt-1 block font-mono text-base text-[#93c5fd]">
                {fk.reach.toFixed(1)} u
              </span>
            </div>
            <div className="bg-[#050505] p-3">
              <span className="block font-mono text-[10px] uppercase text-[#71717a]">
                Max Reach
              </span>
              <span className="mt-1 block font-mono text-base text-[#a1a1aa]">
                {fk.maxReach} u
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
