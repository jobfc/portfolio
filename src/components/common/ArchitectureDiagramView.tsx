import { useMemo, useState } from 'react';
import type { ArchitectureDiagram, ArchitectureNode } from '@/types/portfolio';

interface Props {
  diagram: ArchitectureDiagram;
  compact?: boolean;
}

const KIND_ACCENT: Record<ArchitectureNode['kind'], string> = {
  client: '#e4e4e7',
  edge: '#3b82f6',
  compute: '#93c5fd',
  service: '#8b5cf6',
  data: '#10b981',
  infra: '#71717a',
  ci: '#f59e0b',
  sensor: '#60a5fa',
};

export function ArchitectureDiagramView({ diagram, compact = false }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const layout = useMemo(() => {
    const layers = new Map<number, ArchitectureNode[]>();
    for (const node of diagram.nodes) {
      const bucket = layers.get(node.layer) ?? [];
      bucket.push(node);
      layers.set(node.layer, bucket);
    }
    const sortedLayerKeys = Array.from(layers.keys()).sort((a, b) => a - b);
    const width = 760;
    const height = compact ? 200 : 280;
    const colGap = width / Math.max(1, sortedLayerKeys.length);

    const positions = new Map<string, { x: number; y: number }>();

    sortedLayerKeys.forEach((layerKey, colIdx) => {
      const nodesInLayer = layers.get(layerKey) ?? [];
      const rowGap = height / (nodesInLayer.length + 1);
      nodesInLayer.forEach((node, rowIdx) => {
        positions.set(node.id, {
          x: colGap * colIdx + colGap / 2,
          y: rowGap * (rowIdx + 1),
        });
      });
    });

    return { width, height, positions };
  }, [diagram.nodes, compact]);

  const connectedNodes = useMemo(() => {
    if (!activeId) return new Set<string>();
    const set = new Set<string>([activeId]);
    for (const edge of diagram.edges) {
      if (edge.from === activeId) set.add(edge.to);
      if (edge.to === activeId) set.add(edge.from);
    }
    return set;
  }, [activeId, diagram.edges]);

  const activeNode = diagram.nodes.find((n) => n.id === activeId);

  return (
    <div className="border border-[#1a1a1f] bg-[#08080a]">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a1a1f] px-4 py-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
              Architecture Diagram
            </p>
            <h3 className="mt-0.5 text-sm font-medium text-white">{diagram.title}</h3>
          </div>
          <p className="text-[11px] text-[#71717a]">
            {activeNode
              ? `Inspecting: ${activeNode.label}${activeNode.sublabel ? ` (${activeNode.sublabel})` : ''}`
              : 'Hover or click a node to inspect connections'}
          </p>
        </div>
      )}

      <div className="relative overflow-x-auto p-2 sm:p-4">
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className={`h-auto w-full min-w-[460px] ${compact ? 'max-h-[160px]' : 'max-h-[300px]'}`}
          role="img"
          aria-label={diagram.title}
        >
          <defs>
            <marker
              id="arch-arrow"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="#3b82f6" />
            </marker>
            <marker
              id="arch-arrow-muted"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="#32323c" />
            </marker>
          </defs>

          {diagram.edges.map((edge, idx) => {
            const from = layout.positions.get(edge.from);
            const to = layout.positions.get(edge.to);
            if (!from || !to) return null;
            const highlighted =
              activeId !== null && (edge.from === activeId || edge.to === activeId);
            const dimmed = activeId !== null && !highlighted;
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={highlighted ? '#3b82f6' : '#2a2a33'}
                  strokeWidth={highlighted ? 1.6 : 1}
                  strokeOpacity={dimmed ? 0.2 : 0.9}
                  strokeDasharray={highlighted ? '4 2' : undefined}
                  markerEnd={highlighted ? 'url(#arch-arrow)' : 'url(#arch-arrow-muted)'}
                />
                {!compact && edge.label && (
                  <text
                    x={midX}
                    y={midY - 6}
                    textAnchor="middle"
                    className="fill-[#71717a] font-mono text-[9px]"
                    opacity={dimmed ? 0.2 : 0.95}
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}

          {diagram.nodes.map((node) => {
            const pos = layout.positions.get(node.id);
            if (!pos) return null;
            const nodeWidth = compact ? 116 : 136;
            const nodeHeight = compact ? 42 : 50;
            const isSelected = activeId === node.id;
            const isConnected = activeId === null || connectedNodes.has(node.id);
            const accent = KIND_ACCENT[node.kind];

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x - nodeWidth / 2}, ${pos.y - nodeHeight / 2})`}
                onMouseEnter={() => setActiveId(node.id)}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => setActiveId((prev) => (prev === node.id ? null : node.id))}
                className="cursor-pointer transition-opacity"
                opacity={isConnected ? 1 : 0.3}
              >
                <rect
                  width={nodeWidth}
                  height={nodeHeight}
                  rx="2"
                  fill="#0d0d11"
                  stroke={isSelected ? accent : '#24242b'}
                  strokeWidth={isSelected ? 1.4 : 1}
                />
                <rect width={nodeWidth} height="2" fill={accent} opacity={isSelected ? 0.95 : 0.45} />
                <text
                  x={nodeWidth / 2}
                  y={node.sublabel && !compact ? 22 : nodeHeight / 2 + 4}
                  textAnchor="middle"
                  className="fill-[#f5f5f7] font-sans text-[11px] font-medium"
                >
                  {node.label}
                </text>
                {node.sublabel && !compact && (
                  <text
                    x={nodeWidth / 2}
                    y={37}
                    textAnchor="middle"
                    className="fill-[#71717a] font-mono text-[9px]"
                  >
                    {node.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {!compact && (
        <div className="border-t border-[#1a1a1f] px-4 py-2.5 text-[11px] text-[#71717a]">
          {diagram.description}
        </div>
      )}
    </div>
  );
}
