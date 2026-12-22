import type { LabEntry } from '@/types/portfolio';

export const LAB_ENTRIES: LabEntry[] = [
  {
    id: 'lab-fk-solver',
    title: 'Planar 3-DOF Forward Kinematics & Workspace Analysis',
    category: 'Robotics',
    date: 'Notebook Entry',
    status: 'Active',
    summary:
      'Browser-native kinematics model exploring joint angle accumulation, link lengths, and reachable workspace boundaries for planar manipulators.',
    technicalNotes: [
      'Cumulative angle formulation: phi_i = sum(theta_1..theta_i).',
      'Cartesian y-up coordinates converted to SVG y-down viewport during render.',
      'Joint limits clamped symmetrically to prevent unphysical self-intersection demonstrations.',
    ],
    technologies: ['TypeScript', 'Trigonometry', 'SVG', 'Vitest'],
    challenges: [
      'Mapping angle sliders to intuitive visual rotation direction in browser coordinates.',
    ],
    outcomes: [
      'Deployed live inside the Interactive Engineering Playground (/playground).',
    ],
  },
  {
    id: 'lab-hpa-dynamics',
    title: 'Horizontal Pod Autoscaling Stabilization Study',
    category: 'Cloud Infrastructure',
    date: 'Notebook Entry',
    status: 'Active',
    summary:
      'Simulation of Kubernetes HPA scaling formulas comparing fast scale-up reaction against stabilized scale-down windows to prevent replica thrashing.',
    technicalNotes: [
      'Reconcile equation follows desired = ceil(current * (utilization / target)).',
      'Traffic bursts test headroom gap between desired replicas and ready containers.',
    ],
    technologies: ['Kubernetes', 'HPA', 'TypeScript', 'Control Loops'],
    challenges: [
      'Balancing cost efficiency against latency spikes during sudden load steps.',
    ],
    outcomes: [
      'Interactive simulator implemented in /playground with explicit simulation labeling.',
    ],
  },
  {
    id: 'lab-rag-chunking',
    title: 'Document Chunking & Grounded Retrieval Notes',
    category: 'AI and Machine Learning',
    date: 'Notebook Entry',
    status: 'Documenting',
    summary:
      'Reference notes on designing retrieval pipelines that preserve section context and cite explicit source passages instead of generating unsupported answers.',
    technicalNotes: [
      'Markdown header-aware splitting preserves semantic structure better than blind fixed-character slices.',
      'Minimum similarity thresholds allow graceful abstention when context is missing.',
    ],
    technologies: ['Python', 'RAG', 'Embeddings', 'FastAPI'],
    challenges: [
      'Preventing tables and code blocks from splitting awkwardly across chunk boundaries.',
    ],
    outcomes: [
      'Architecture documented under Cloud & DevOps (/projects/cloud-hosted-rag-chatbot).',
    ],
  },
  {
    id: 'lab-edge-tunnel',
    title: 'Zero-Port-Forwarding Raspberry Pi Hosting',
    category: 'IoT',
    date: 'Notebook Entry',
    status: 'Documenting',
    summary:
      'Hardening self-hosted workloads behind outbound-only encrypted tunnels while exposing only sanitized public health summaries.',
    technicalNotes: [
      'No private IP ranges, SSH ports, or administrative panels are exposed to the public internet.',
      'Docker Compose restart policies maintain service continuity across power cycles.',
    ],
    technologies: ['Raspberry Pi 5', 'Docker', 'Cloudflare Tunnel', 'Linux'],
    challenges: [
      'Separating public status reporting from private observability dashboards.',
    ],
    outcomes: [
      'Public-safe overview documented in /homelab.',
    ],
  },
  {
    id: 'lab-portfolio-arch',
    title: 'Modular Engineering Portfolio Architecture',
    category: 'Software Engineering',
    date: 'Notebook Entry',
    status: 'Completed',
    summary:
      'Building a strict-TypeScript React + Vite frontend paired with a lightweight Node.js API for moderated guestbook entries, live GitHub stats, and admin workflows.',
    technicalNotes: [
      'All project and lab content is data-driven rather than hardcoded in JSX.',
      'Respects prefers-reduced-motion and avoids unnecessary WebGL overhead.',
    ],
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js'],
    challenges: [
      'Maintaining premium visual restraint without relying on stock photos or heavy shaders.',
    ],
    outcomes: [
      'Production-ready codebase with automated CI checks and Docker packaging.',
    ],
  },
  {
    id: 'lab-research-log',
    title: 'Research Notes Archive [Placeholder]',
    category: 'Research',
    date: 'Template',
    status: 'Queued',
    summary:
      'Dedicated entry slot for future verified papers, preprints, benchmarks, and reproducible lab notes. Update src/data/lab.ts to publish.',
    technicalNotes: [
      'Keep claims verifiable and link to primary code or PDFs when available.',
    ],
    technologies: ['Documentation', 'Reproducibility'],
    challenges: [
      'Ensure all published benchmarks clearly state hardware and dataset conditions.',
    ],
    outcomes: [
      'Ready for future verified research documentation.',
    ],
  },
];
