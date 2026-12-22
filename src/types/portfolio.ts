export type DomainCategory =
  | 'Robotics'
  | 'AI'
  | 'Cloud'
  | 'DevOps'
  | 'Software'
  | 'IoT'
  | 'Infrastructure';

export type ProjectStatus =
  | 'Completed'
  | 'Ongoing'
  | 'Experiment'
  | 'Simulation'
  | 'Planned';

export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel?: string;
  layer: number; // 0 = client/edge, 1 = compute/gateway, 2 = core/service, 3 = data/infra
  kind: 'client' | 'edge' | 'compute' | 'service' | 'data' | 'infra' | 'ci' | 'sensor';
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ArchitectureDiagram {
  title: string;
  description: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
}

export interface ProjectRecord {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  domain: DomainCategory;
  domains: DomainCategory[];
  technologies: string[];
  status: ProjectStatus;
  featured: boolean;
  isCloudDevOps: boolean;
  updatedAt?: string;
  githubUrl?: string; // Omit when not yet configured; never fabricate
  liveUrl?: string; // Omit when not yet configured; never fabricate
  problemStatement: string;
  solution: string;
  implementationDetails: string[];
  developmentProcess: string[];
  deploymentProcess: string[];
  cicdPipeline: string[];
  securityConsiderations: string[];
  monitoringObservability: string[];
  costConsiderations?: string[];
  challengesAndLessons: string[];
  performanceNotes?: string;
  architecture: ArchitectureDiagram;
  screenshotsPlaceholder?: string;
}

export type LabCategory =
  | 'Robotics'
  | 'AI and Machine Learning'
  | 'IoT'
  | 'Cloud Infrastructure'
  | 'Software Engineering'
  | 'Research';

export interface LabEntry {
  id: string;
  title: string;
  category: LabCategory;
  date: string;
  status: 'Active' | 'Completed' | 'Documenting' | 'Queued';
  summary: string;
  technicalNotes: string[];
  technologies: string[];
  challenges: string[];
  outcomes: string[];
  githubUrl?: string;
  diagram?: ArchitectureDiagram;
}

export interface HomelabService {
  id: string;
  name: string;
  role: string;
  category: 'Edge' | 'Runtime' | 'Observability' | 'Storage' | 'Application';
  publiclyVisible: boolean;
  exposure: 'Cloudflare Tunnel' | 'Internal Only' | 'Not Public';
  healthEndpoint?: string; // Only configured when public & safe
  notes: string;
}

export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  link?: string;
  createdAt: string;
  approved: boolean;
}

export interface PortfolioStats {
  configured: boolean;
  github?: {
    username: string;
    available: boolean;
    publicRepos: number | null;
    followers: number | null;
    totalStars: number | null;
    languages: Array<{ name: string; count: number }>;
    recentActivityCount: number | null;
    error?: string;
  };
  portfolio: {
    registeredProjects: number;
    cloudDevOpsBlueprints: number;
    labEntries: number;
    verifiedLiveDeployments: number;
  };
  uptime: {
    available: boolean;
    processUptimeSeconds: number | null;
    lastChecked: string;
    note: string;
  };
  visitors: {
    available: boolean;
    count: number | null;
    note: string;
  };
  deployments: Array<{
    name: string;
    url?: string;
    status: 'healthy' | 'degraded' | 'offline' | 'unconfigured';
    latencyMs?: number;
  }>;
}
