import { useEffect, useState } from 'react';
import { Activity, Pause, Play, RotateCcw } from 'lucide-react';
import { computeHpaDecision } from '@/lib/hpa';

const MIN_REPLICAS = 1;
const MAX_REPLICAS = 10;
const TARGET_CPU = 60;
const RPS_PER_POD_AT_100 = 120;

export function K8sHpaSimulator() {
  const [trafficRps, setTrafficRps] = useState(110);
  const [replicas, setReplicas] = useState(2);
  const [running, setRunning] = useState(true);
  const [history, setHistory] = useState<Array<{ tick: number; cpu: number; replicas: number }>>([]);
  const [eventLog, setEventLog] = useState<string[]>([
    'HPA initialized: minReplicas=1, maxReplicas=10, targetCPUUtilization=60%.',
  ]);
  const [tick, setTick] = useState(0);

  const preview = computeHpaDecision({
    currentReplicas: replicas,
    minReplicas: MIN_REPLICAS,
    maxReplicas: MAX_REPLICAS,
    targetCpuPercent: TARGET_CPU,
    trafficRps,
    rpsPerPodAt100Pct: RPS_PER_POD_AT_100,
  });

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setTick((t) => t + 1);
      setReplicas((curr) => {
        const decision = computeHpaDecision({
          currentReplicas: curr,
          minReplicas: MIN_REPLICAS,
          maxReplicas: MAX_REPLICAS,
          targetCpuPercent: TARGET_CPU,
          trafficRps,
          rpsPerPodAt100Pct: RPS_PER_POD_AT_100,
        });

        setHistory((prev) => [
          ...prev.slice(-23),
          { tick: tick + 1, cpu: decision.cpuUtilizationPercent, replicas: curr },
        ]);

        if (decision.desiredReplicas !== curr) {
          // Step smoothly by 1-2 replicas to simulate container readiness lag
          const next =
            decision.desiredReplicas > curr
              ? Math.min(decision.desiredReplicas, curr + Math.max(1, Math.ceil((decision.desiredReplicas - curr) / 2)))
              : curr - 1;
          setEventLog((log) => [
            `[t+${tick + 1}s] ${curr} → ${next} pods (target ${decision.desiredReplicas}) · CPU ${decision.cpuUtilizationPercent}%`,
            ...log.slice(0, 6),
          ]);
          return next;
        }
        return curr;
      });
    }, 1400);

    return () => window.clearInterval(timer);
  }, [running, trafficRps, tick]);

  const cpuColor =
    preview.cpuUtilizationPercent > 80
      ? 'bg-red-500'
      : preview.cpuUtilizationPercent > 60
        ? 'bg-amber-400'
        : 'bg-emerald-400';

  return (
    <div className="border border-[#1a1a1f] bg-[#08080a]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a1a1f] px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-amber-300">
              Simulation
            </span>
            <span className="font-mono text-[10px] text-[#71717a]">
              Not connected to a live cluster
            </span>
          </div>
          <h3 className="mt-2 font-display text-lg font-medium text-white">
            Kubernetes Horizontal Pod Autoscaler (HPA)
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 border border-[#24242b] bg-[#0f0f12] px-3 py-1.5 font-mono text-[11px] text-[#e4e4e7] transition hover:border-[#3b82f6]/50"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {running ? 'Pause' : 'Resume'}
          </button>
          <button
            type="button"
            onClick={() => {
              setTrafficRps(110);
              setReplicas(2);
              setHistory([]);
              setTick(0);
              setEventLog(['Simulation reset to baseline (2 pods, 110 req/s).']);
            }}
            className="inline-flex items-center gap-1.5 border border-[#24242b] bg-[#0f0f12] px-3 py-1.5 font-mono text-[11px] text-[#a1a1aa] transition hover:text-white"
            aria-label="Reset simulation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-3">
        {/* Controls & Telemetry */}
        <div className="space-y-5 lg:col-span-1">
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="hpa-traffic" className="text-[#a1a1aa]">
                Simulated Traffic Load
              </label>
              <span className="font-mono text-white">{trafficRps} req/s</span>
            </div>
            <input
              id="hpa-traffic"
              type="range"
              min={20}
              max={950}
              step={10}
              value={trafficRps}
              onChange={(e) => setTrafficRps(Number(e.target.value))}
              className="mt-2 w-full accent-[#3b82f6]"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[
                { label: 'Idle (50)', val: 50 },
                { label: 'Steady (220)', val: 220 },
                { label: 'Spike (580)', val: 580 },
                { label: 'Peak (840)', val: 840 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setTrafficRps(preset.val)}
                  className="border border-[#24242b] bg-[#0d0d11] px-2 py-1 font-mono text-[10px] text-[#a1a1aa] transition hover:border-[#3b82f6]/50 hover:text-white"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-[#1a1a1f] bg-[#050505] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#71717a]">Avg Pod CPU Utilization</span>
              <span className="font-mono text-white">{preview.cpuUtilizationPercent}%</span>
            </div>
            <div className="mt-2 h-2 w-full bg-[#141418]">
              <div
                className={`h-full transition-all duration-300 ${cpuColor}`}
                style={{ width: `${preview.cpuUtilizationPercent}%` }}
              />
            </div>
            <p className="mt-2 font-mono text-[10px] text-[#71717a]">
              Target: {TARGET_CPU}% · Capacity/pod: {RPS_PER_POD_AT_100} req/s
            </p>
          </div>

          <div className="grid grid-cols-2 gap-px border border-[#1a1a1f] bg-[#1a1a1f]">
            <div className="bg-[#050505] p-3">
              <span className="block font-mono text-[10px] uppercase text-[#71717a]">
                Active Pods
              </span>
              <span className="mt-1 block font-display text-2xl text-white">
                {replicas} <span className="text-xs text-[#52525b]">/ {MAX_REPLICAS}</span>
              </span>
            </div>
            <div className="bg-[#050505] p-3">
              <span className="block font-mono text-[10px] uppercase text-[#71717a]">
                Desired
              </span>
              <span className="mt-1 block font-display text-2xl text-[#93c5fd]">
                {preview.desiredReplicas}
              </span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#71717a]">{preview.reason}</p>
        </div>

        {/* Pod Replica Pool + Mini Utilization Graph */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717a]">
              Replica Pool (Deployment)
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {Array.from({ length: MAX_REPLICAS }).map((_, i) => {
                const active = i < replicas;
                const pending = !active && i < preview.desiredReplicas;
                return (
                  <div
                    key={i}
                    className={`border p-3 transition-all duration-300 ${
                      active
                        ? 'border-[#3b82f6]/50 bg-[#0d111a]'
                        : pending
                          ? 'border-amber-500/40 border-dashed bg-amber-500/5'
                          : 'border-[#18181d] bg-[#060608] opacity-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-[#a1a1aa]">pod-{i + 1}</span>
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          active ? 'bg-emerald-400' : pending ? 'bg-amber-400' : 'bg-[#27272f]'
                        }`}
                      />
                    </div>
                    <p className="mt-2 font-mono text-[10px] text-[#71717a]">
                      {active ? `${preview.cpuUtilizationPercent}% cpu` : pending ? 'scaling…' : 'idle slot'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border border-[#1a1a1f] bg-[#050505] p-4">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-[#71717a]">
              <span>CPU Utilization History</span>
              <span className="inline-flex items-center gap-1">
                <Activity className="h-3 w-3 text-[#3b82f6]" /> target {TARGET_CPU}%
              </span>
            </div>
            <div className="mt-3 flex h-24 items-end gap-1 border-b border-[#1a1a1f] pb-1">
              {history.length === 0 ? (
                <span className="m-auto font-mono text-[10px] text-[#52525b]">
                  Collecting simulation samples…
                </span>
              ) : (
                history.map((pt, idx) => (
                  <div
                    key={`${pt.tick}-${idx}`}
                    className="flex-1 bg-[#3b82f6]/60 transition-all"
                    style={{ height: `${Math.max(4, pt.cpu)}%` }}
                    title={`CPU ${pt.cpu}% · ${pt.replicas} pods`}
                  />
                ))
              )}
            </div>
          </div>

          <div className="border border-[#1a1a1f] bg-[#050505] p-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717a]">
              Reconciliation Events
            </p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-[#a1a1aa]">
              {eventLog.map((line, i) => (
                <li key={i} className="truncate">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
