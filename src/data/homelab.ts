import type { HomelabService } from '@/types/portfolio';

export const HOMELAB_OVERVIEW = {
  hostSummary: 'Raspberry Pi 5 (Self-Hosted Lab Node)',
  exposureModel: 'Outbound-only Cloudflare Tunnel — zero inbound router port forwarding.',
  safetyNote:
    'Private IP addresses, SSH details, secrets, credentials, internal network topology, and administrative endpoints are intentionally never published.',
  components: [
    'Raspberry Pi 5',
    'Docker Engine & Compose',
    'Cloudflare Tunnel',
    'Self-hosted Applications',
    'Health & Uptime Monitoring',
    'Backup Infrastructure',
    'Automated Container Updates',
  ],
  deploymentHistory: [
    {
      label: 'Architecture Baseline',
      description: 'Containerized runtime layout with outbound tunnel routing and public/private isolation.',
      date: 'Documented',
    },
    {
      label: 'Backup Strategy',
      description: 'Scheduled encrypted snapshots for persistent application volumes.',
      date: 'Planned / Verify',
    },
    {
      label: 'Observability Hook',
      description: 'Safe public health endpoint integration slot via DEPLOYMENT_HEALTH_URLS.',
      date: 'Configurable',
    },
  ],
};

export const HOMELAB_SERVICES: HomelabService[] = [
  {
    id: 'cf-tunnel',
    name: 'Cloudflare Tunnel Connector',
    role: 'Encrypted outbound edge ingress for explicitly allowlisted public routes.',
    category: 'Edge',
    publiclyVisible: true,
    exposure: 'Cloudflare Tunnel',
    notes: 'Terminates public TLS at the edge without opening local firewall ports.',
  },
  {
    id: 'docker-runtime',
    name: 'Docker Engine',
    role: 'Isolated container runtime with explicit restart policies and resource limits.',
    category: 'Runtime',
    publiclyVisible: true,
    exposure: 'Internal Only',
    notes: 'Hosts stateless services and self-hosted lab utilities.',
  },
  {
    id: 'monitoring-stack',
    name: 'Monitoring & Alerts',
    role: 'Tracks host health, disk headroom, and container restart frequency.',
    category: 'Observability',
    publiclyVisible: false,
    exposure: 'Not Public',
    notes: 'Admin dashboards stay strictly internal; only sanitized status is shared.',
  },
  {
    id: 'backup-worker',
    name: 'Backup Runner',
    role: 'Automated volume snapshot and off-host encrypted backup workflow.',
    category: 'Storage',
    publiclyVisible: false,
    exposure: 'Internal Only',
    notes: 'Never exposes raw storage or credentials externally.',
  },
  {
    id: 'portfolio-mirror',
    name: 'Public Web Services',
    role: 'Optional self-hosted deployment target for web applications and APIs.',
    category: 'Application',
    publiclyVisible: true,
    exposure: 'Cloudflare Tunnel',
    notes: 'Live health checks appear on /stats when configured in backend environment variables.',
  },
];
