import { useState } from 'react';
import { ArchitectureDiagramView } from '@/components/common/ArchitectureDiagramView';
import type { ArchitectureDiagram } from '@/types/portfolio';

const TOPOLOGIES: Array<{
  id: string;
  label: string;
  diagram: ArchitectureDiagram;
  securityNotes: string[];
  costNotes: string[];
  scalingNotes: string[];
}> = [
  {
    id: 'cloud-run-rag',
    label: 'Cloud Run + RAG',
    diagram: {
      title: 'Serverless Web & RAG Inference',
      description: 'Edge-proxied frontend calling containerized RAG inference backed by a vector store.',
      nodes: [
        { id: 'client', label: 'Browser Client', layer: 0, kind: 'client' },
        { id: 'edge', label: 'Cloudflare Edge', sublabel: 'TLS + WAF', layer: 1, kind: 'edge' },
        { id: 'api', label: 'Cloud Run API', sublabel: 'Autoscaled', layer: 2, kind: 'compute' },
        { id: 'vec', label: 'Vector Store', sublabel: 'Indexed Docs', layer: 3, kind: 'data' },
        { id: 'llm', label: 'LLM Gateway', sublabel: 'Grounded', layer: 3, kind: 'service' },
      ],
      edges: [
        { from: 'client', to: 'edge', label: 'HTTPS' },
        { from: 'edge', to: 'api', label: '/api/chat' },
        { from: 'api', to: 'vec', label: 'Retrieve' },
        { from: 'api', to: 'llm', label: 'Generate' },
      ],
    },
    securityNotes: [
      'API keys remain exclusively inside server-side secret storage.',
      'Rate limiting protects inference endpoints from quota abuse.',
    ],
    costNotes: [
      'Scale-to-zero Cloud Run minimizes idle spend for portfolio workloads.',
    ],
    scalingNotes: [
      'Stateless API containers scale horizontally based on request concurrency.',
    ],
  },
  {
    id: 'homelab-edge',
    label: 'Pi 5 Homelab Edge',
    diagram: {
      title: 'Zero-Inbound-Port Homelab Exposure',
      description: 'Self-hosted containers published only through outbound encrypted tunnels.',
      nodes: [
        { id: 'visitor', label: 'Public Visitor', layer: 0, kind: 'client' },
        { id: 'cf', label: 'Cloudflare Edge', sublabel: 'Zero Trust', layer: 1, kind: 'edge' },
        { id: 'tun', label: 'Tunnel Daemon', sublabel: 'Outbound Only', layer: 2, kind: 'service' },
        { id: 'app', label: 'Docker Services', sublabel: 'Raspberry Pi 5', layer: 3, kind: 'compute' },
      ],
      edges: [
        { from: 'visitor', to: 'cf', label: 'HTTPS' },
        { from: 'cf', to: 'tun', label: 'Encrypted' },
        { from: 'tun', to: 'app', label: 'Local Route' },
      ],
    },
    securityNotes: [
      'No router port forwarding, no public SSH, and no exposed private IP ranges.',
      'Administrative dashboards remain internal-only.',
    ],
    costNotes: [
      'Predictable low hardware power envelope on Raspberry Pi 5.',
    ],
    scalingNotes: [
      'Best suited for lightweight personal utilities, telemetry, and lab prototypes.',
    ],
  },
];

export function CloudTopologyPlayground() {
  const [selectedId, setSelectedId] = useState(TOPOLOGIES[0].id);
  const current = TOPOLOGIES.find((t) => t.id === selectedId) ?? TOPOLOGIES[0];

  return (
    <div className="border border-[#1a1a1f] bg-[#08080a]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1a1a1f] px-5 py-4">
        <div>
          <span className="border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-violet-300">
            Topology Inspector
          </span>
          <h3 className="mt-2 font-display text-lg font-medium text-white">
            Cloud &amp; Infrastructure Architecture Explorer
          </h3>
        </div>

        <div className="flex gap-1.5">
          {TOPOLOGIES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`border px-3 py-1.5 font-mono text-[11px] transition ${
                selectedId === t.id
                  ? 'border-[#3b82f6] bg-[#3b82f6]/10 text-white'
                  : 'border-[#24242b] bg-[#0f0f12] text-[#a1a1aa] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5 p-5">
        <ArchitectureDiagramView diagram={current.diagram} />

        <div className="grid gap-4 md:grid-cols-3">
          <div className="border border-[#1a1a1f] bg-[#050505] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717a]">
              Security Posture
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#a1a1aa]">
              {current.securityNotes.map((n) => (
                <li key={n}>• {n}</li>
              ))}
            </ul>
          </div>
          <div className="border border-[#1a1a1f] bg-[#050505] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717a]">
              Scaling Model
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#a1a1aa]">
              {current.scalingNotes.map((n) => (
                <li key={n}>• {n}</li>
              ))}
            </ul>
          </div>
          <div className="border border-[#1a1a1f] bg-[#050505] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717a]">
              Cost Notes
            </p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#a1a1aa]">
              {current.costNotes.map((n) => (
                <li key={n}>• {n}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
