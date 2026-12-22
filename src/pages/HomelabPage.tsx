import { Lock, Server, Shield } from 'lucide-react';
import { HOMELAB_OVERVIEW, HOMELAB_SERVICES } from '@/data/homelab';
import { ArchitectureDiagramView } from '@/components/common/ArchitectureDiagramView';
import { PageMeta } from '@/components/common/PageMeta';

const HOMELAB_DIAGRAM = {
  title: 'Sanitized Homelab Edge Architecture',
  description:
    'Outbound-only encrypted tunnel pattern. Internal subnets, IPs, SSH, and admin endpoints are omitted.',
  nodes: [
    { id: 'pub', label: 'Public Web', sublabel: 'HTTPS Only', layer: 0, kind: 'client' as const },
    { id: 'cf', label: 'Cloudflare Edge', sublabel: 'TLS Termination', layer: 1, kind: 'edge' as const },
    { id: 'tun', label: 'Encrypted Tunnel', sublabel: 'Outbound Only', layer: 2, kind: 'service' as const },
    { id: 'pi', label: 'Raspberry Pi 5', sublabel: 'Docker Runtime', layer: 3, kind: 'compute' as const },
  ],
  edges: [
    { from: 'pub', to: 'cf' },
    { from: 'cf', to: 'tun', label: 'Zero Trust' },
    { from: 'tun', to: 'pi', label: 'Allowlisted' },
  ],
};

export function HomelabPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta
        title="Homelab — Job F C"
        description="Public-safe overview of self-hosted Raspberry Pi 5 infrastructure, Docker workloads, and Cloudflare Tunnel architecture."
      />

      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
        Self-Hosted Infrastructure
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-white">
        Homelab
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a1a1aa]">
        {HOMELAB_OVERVIEW.hostSummary} — {HOMELAB_OVERVIEW.exposureModel}
      </p>

      <div className="mt-6 flex items-start gap-3 border border-emerald-500/25 bg-emerald-500/5 p-4 text-xs leading-relaxed text-emerald-200/90">
        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        <span>{HOMELAB_OVERVIEW.safetyNote}</span>
      </div>

      <div className="mt-8">
        <ArchitectureDiagramView diagram={HOMELAB_DIAGRAM} />
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        <div className="border border-[#1a1a1f] bg-[#08080a] p-6 lg:col-span-2">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-[#93c5fd]" />
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
              Service Exposure Matrix
            </h2>
          </div>

          <div className="mt-4 divide-y divide-[#1a1a1f]">
            {HOMELAB_SERVICES.map((svc) => (
              <div key={svc.id} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-sm font-medium text-white">{svc.name}</h3>
                  <p className="mt-1 text-xs text-[#8a8a93]">{svc.role}</p>
                </div>
                <span
                  className={`inline-flex w-fit items-center gap-1.5 border px-2.5 py-0.5 font-mono text-[10px] ${
                    svc.exposure === 'Cloudflare Tunnel'
                      ? 'border-[#3b82f6]/30 bg-[#3b82f6]/10 text-[#93c5fd]'
                      : 'border-[#24242b] bg-[#0f0f12] text-[#71717a]'
                  }`}
                >
                  {svc.exposure !== 'Cloudflare Tunnel' && <Lock className="h-3 w-3" />}
                  {svc.exposure}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="border border-[#1a1a1f] bg-[#08080a] p-6">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
              Core Components
            </h2>
            <ul className="mt-3 space-y-2 text-xs text-[#d4d4d8]">
              {HOMELAB_OVERVIEW.components.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="h-1 w-1 bg-[#3b82f6]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[#1a1a1f] bg-[#08080a] p-6">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
              Deployment History
            </h2>
            <ul className="mt-3 space-y-3">
              {HOMELAB_OVERVIEW.deploymentHistory.map((ev) => (
                <li key={ev.label} className="border-l border-[#24242b] pl-3">
                  <p className="text-xs font-medium text-white">{ev.label}</p>
                  <p className="mt-0.5 text-[11px] text-[#8a8a93]">{ev.description}</p>
                  <span className="mt-1 block font-mono text-[10px] text-[#52525b]">{ev.date}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
