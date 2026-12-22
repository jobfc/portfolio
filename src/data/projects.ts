import type { ProjectRecord } from '@/types/portfolio';

export const PROJECTS: ProjectRecord[] = [
  {
    slug: 'dual-robotic-arm-system',
    title: 'Dual Robotic Arm System',
    tagline: 'Vision-enabled object detection arm paired with a pen-controlled writing arm.',
    description:
      'Designed two coordinated robotic arms: one vision-enabled with a camera for object detection and the other pen-controlled for writing tasks, combining computer vision with precise servo actuation.',
    domain: 'Robotics',
    domains: ['Robotics', 'AI'],
    technologies: ['Computer Vision', 'Servo Actuation', 'Robotics & AI', 'Python', 'Embedded Systems'],
    status: 'Ongoing',
    featured: true,
    isCloudDevOps: false,
    updatedAt: 'Jul 2025 – Present',
    problemStatement:
      'Coordinate real-time visual perception with accurate physical actuation across two specialized manipulators.',
    solution:
      'Paired a camera-equipped perception arm for object detection with a dedicated pen-actuated writing arm.',
    implementationDetails: [
      'Real-time camera feed processed for object detection and target localization.',
      'Servo actuation calibrated for repeatable pen-based writing trajectories.',
    ],
    developmentProcess: [
      'Iterative mechanical assembly, servo calibration, and vision-to-motion integration.',
    ],
    deploymentProcess: ['Deployed on local embedded hardware for live demonstrations.'],
    cicdPipeline: ['Manual hardware-in-the-loop verification.'],
    securityConsiderations: ['Local vision processing with no external video streaming.'],
    monitoringObservability: ['Visual alignment and servo position checks during runs.'],
    challengesAndLessons: [
      'Synchronizing camera coordinate frames with physical servo limits requires careful calibration.',
    ],
    architecture: {
      title: 'Dual Arm Vision & Actuation',
      description: 'Camera perception arm feeding coordinates to a pen-controlled writing arm.',
      nodes: [
        { id: 'cam', label: 'Vision Camera', sublabel: 'Object Detection', layer: 0, kind: 'sensor' },
        { id: 'cv', label: 'CV Pipeline', sublabel: 'Localization', layer: 1, kind: 'compute' },
        { id: 'arm1', label: 'Vision Arm', sublabel: 'Perception', layer: 2, kind: 'service' },
        { id: 'arm2', label: 'Writing Arm', sublabel: 'Servo Pen', layer: 2, kind: 'edge' },
      ],
      edges: [
        { from: 'cam', to: 'cv' },
        { from: 'cv', to: 'arm1' },
        { from: 'cv', to: 'arm2', label: 'Trajectory' },
      ],
    },
  },
  {
    slug: 'ai-teaching-robot',
    title: 'AI Teaching Robot',
    tagline: 'Interactive learning robot combining speech, gestures, and AI-driven explanations.',
    description:
      'Developed an interactive teaching robot that assists in learning by combining speech interaction, expressive gestures, and AI-driven explanations to make lessons engaging.',
    domain: 'Robotics',
    domains: ['Robotics', 'AI'],
    technologies: ['Robotics & AI', 'Speech Interaction', 'Embedded Systems', 'Gesture Control'],
    status: 'Ongoing',
    featured: true,
    isCloudDevOps: false,
    updatedAt: 'Apr 2023 – Present',
    problemStatement:
      'Make self-paced and classroom learning more interactive through physical human-robot interaction.',
    solution:
      'Integrated conversational AI explanations with synchronized speech output and physical gestures.',
    implementationDetails: [
      'Speech input/output loop paired with gesture actuation.',
      'Structured explanation flow tailored for student engagement.',
    ],
    developmentProcess: ['Prototyped hardware chassis, audio pipeline, and gesture sequences.'],
    deploymentProcess: ['Demonstrated in live educational and outreach sessions.'],
    cicdPipeline: ['Iterative bench testing with student feedback.'],
    securityConsiderations: ['Scoped prompts and controlled classroom interaction flow.'],
    monitoringObservability: ['Audio and actuator responsiveness checks.'],
    challengesAndLessons: [
      'Timing physical gestures naturally with spoken explanations significantly improves engagement.',
    ],
    architecture: {
      title: 'Interactive Teaching Loop',
      description: 'Speech and AI reasoning driving synchronized physical gestures.',
      nodes: [
        { id: 'mic', label: 'Student Speech', layer: 0, kind: 'sensor' },
        { id: 'ai', label: 'AI Reasoning', sublabel: 'Explanations', layer: 1, kind: 'compute' },
        { id: 'tts', label: 'Voice Output', layer: 2, kind: 'service' },
        { id: 'gest', label: 'Gesture Servos', layer: 2, kind: 'edge' },
      ],
      edges: [
        { from: 'mic', to: 'ai' },
        { from: 'ai', to: 'tts' },
        { from: 'ai', to: 'gest' },
      ],
    },
  },
  {
    slug: 'smart-room-automation',
    title: 'Smart Room Automation (IoT + AI)',
    tagline: 'Raspberry Pi + Home Assistant environment with "Aaura" wake-word voice & alerts.',
    description:
      'Built a smart environment using Raspberry Pi, USB camera, and Home Assistant. Integrated voice assistant ("Aaura") with wake-word detection, presence-based lighting, and intruder detection alerts.',
    domain: 'IoT',
    domains: ['IoT', 'AI', 'Software'],
    technologies: ['Raspberry Pi', 'Home Assistant', 'USB Camera', 'Wake-Word AI', 'IoT & Embedded Systems'],
    status: 'Completed',
    featured: true,
    isCloudDevOps: false,
    updatedAt: 'Nov 2024 – Dec 2024',
    problemStatement:
      'Unify local voice control, presence-aware lighting, and security alerts on low-power edge hardware.',
    solution:
      'Deployed Home Assistant on Raspberry Pi alongside a USB camera pipeline and custom wake-word assistant ("Aaura").',
    implementationDetails: [
      'Wake-word detection triggers local voice command handling.',
      'Presence-based lighting automation and camera-backed intruder alert triggers.',
    ],
    developmentProcess: ['Configured Home Assistant automations and tested sensor/camera triggers locally.'],
    deploymentProcess: ['Runs continuously on Raspberry Pi edge hardware.'],
    cicdPipeline: ['Local configuration versioning and automation testing.'],
    securityConsiderations: ['Local-first processing keeps camera feeds inside the home network.'],
    monitoringObservability: ['Home Assistant entity states and alert logs.'],
    challengesAndLessons: [
      'Minimizing false wake-word triggers in noisy room acoustics.',
    ],
    architecture: {
      title: 'Smart Room Edge Stack',
      description: 'Raspberry Pi running Home Assistant, "Aaura" voice, and camera alerts.',
      nodes: [
        { id: 'mic', label: 'Mic / USB Cam', layer: 0, kind: 'sensor' },
        { id: 'rpi', label: 'Raspberry Pi', sublabel: 'Home Assistant', layer: 1, kind: 'compute' },
        { id: 'aaura', label: 'Aaura Voice', sublabel: 'Wake-Word', layer: 2, kind: 'service' },
        { id: 'act', label: 'Lights & Alerts', layer: 2, kind: 'edge' },
      ],
      edges: [
        { from: 'mic', to: 'rpi' },
        { from: 'rpi', to: 'aaura' },
        { from: 'rpi', to: 'act' },
      ],
    },
  },
  {
    slug: 'gym-buddy-fitness-robot',
    title: 'Gym Buddy Fitness Robot',
    tagline: 'Exercise monitoring robot providing workout guidance, motivation, and form support.',
    description:
      'Designed a robot that monitors exercises and provides real-time guidance, motivation, and correction support during workouts.',
    domain: 'Robotics',
    domains: ['Robotics', 'AI', 'IoT'],
    technologies: ['Robotics & AI', 'IoT & Embedded Systems', 'Computer Vision', 'Embedded Control'],
    status: 'Completed',
    featured: true,
    isCloudDevOps: false,
    updatedAt: 'Jun 2024 – Sep 2025',
    problemStatement:
      'Provide interactive exercise tracking and motivational feedback without requiring a human trainer.',
    solution:
      'Built a dedicated fitness companion robot combining exercise monitoring with real-time guidance and correction prompts.',
    implementationDetails: [
      'Monitors workout repetitions and posture cues.',
      'Delivers motivational prompts and form correction feedback.',
    ],
    developmentProcess: ['Hardware prototyping, sensor/vision integration, and workout testing.'],
    deploymentProcess: ['Tested across standalone workout sessions.'],
    cicdPipeline: ['Bench and user-session validation.'],
    securityConsiderations: ['On-device processing without cloud video uploads.'],
    monitoringObservability: ['Session feedback and detection accuracy checks.'],
    challengesAndLessons: [
      'Handling varied lighting and user distances during exercise tracking.',
    ],
    architecture: {
      title: 'Fitness Companion Pipeline',
      description: 'Exercise monitoring feeding real-time form and motivation feedback.',
      nodes: [
        { id: 'sens', label: 'Exercise Input', layer: 0, kind: 'sensor' },
        { id: 'proc', label: 'Form & Rep Logic', layer: 1, kind: 'compute' },
        { id: 'fb', label: 'Guidance & Cues', layer: 2, kind: 'edge' },
      ],
      edges: [
        { from: 'sens', to: 'proc' },
        { from: 'proc', to: 'fb' },
      ],
    },
  },
  {
    slug: 'fingerprint-app-flutter-ai',
    title: 'Finderprint App (Flutter + AI)',
    tagline: 'Mobile app detecting fingerprint ridges live via device camera for biometric analysis.',
    description:
      'Created a Flutter mobile application that detects fingerprint ridges live using the device camera, targeting security and biometric analysis workflows.',
    domain: 'AI',
    domains: ['AI', 'Software'],
    technologies: ['Flutter', 'Computer Vision', 'Mobile Camera', 'Biometric Analysis'],
    status: 'Completed',
    featured: true,
    isCloudDevOps: false,
    updatedAt: 'Jul 2025 – Aug 2025',
    problemStatement:
      'Capture and analyze fingerprint ridge patterns using a standard smartphone camera without dedicated hardware scanners.',
    solution:
      'Built a Flutter application applying live camera frame processing to detect and highlight fingerprint ridges.',
    implementationDetails: [
      'Live camera preview stream with ridge detection overlay.',
      'Cross-platform Flutter UI.',
    ],
    developmentProcess: ['Mobile camera tuning, ridge enhancement testing, and UI iteration.'],
    deploymentProcess: ['Built and tested on mobile hardware.'],
    cicdPipeline: ['Flutter build and device testing.'],
    securityConsiderations: ['On-device frame processing without external biometric storage.'],
    monitoringObservability: ['Frame-rate and detection clarity checks.'],
    challengesAndLessons: [
      'Smartphone macro focus and lighting strongly affect ridge contrast.',
    ],
    architecture: {
      title: 'Mobile Ridge Detection',
      description: 'On-device Flutter camera stream processed for fingerprint ridge analysis.',
      nodes: [
        { id: 'cam', label: 'Device Camera', layer: 0, kind: 'sensor' },
        { id: 'cv', label: 'Ridge Detector', layer: 1, kind: 'compute' },
        { id: 'ui', label: 'Flutter UI', layer: 2, kind: 'client' },
      ],
      edges: [
        { from: 'cam', to: 'cv' },
        { from: 'cv', to: 'ui' },
      ],
    },
  },
  {
    slug: 'cloud-resume-challenge',
    title: 'Cloud Resume Challenge',
    tagline: 'Serverless resume delivery with edge CDN, visitor counter API, and automated CI/CD.',
    description:
      'End-to-end cloud architecture combining static asset hosting, HTTPS edge routing, a serverless visitor counter API, persistent NoSQL/SQL state, and automated test-and-deploy pipelines.',
    domain: 'Cloud',
    domains: ['Cloud', 'DevOps', 'Software'],
    technologies: ['Cloud Storage', 'Cloudflare', 'Serverless API', 'Terraform', 'GitHub Actions', 'TypeScript'],
    status: 'Planned',
    featured: true,
    isCloudDevOps: true,
    problemStatement:
      'Demonstrate production cloud fundamentals—static hosting, DNS/TLS, serverless APIs, persistent state, IaC, and CI/CD—within a cohesive, low-cost architecture.',
    solution:
      'Decoupled semantic HTML/CSS/JS frontend hosted in object storage behind a CDN, calling a minimal serverless API that atomically increments and returns the visitor count from a managed database.',
    implementationDetails: [
      'Static frontend built with Vite and served from private object storage through a CDN distribution.',
      'Visitor counter endpoint exposes GET /visitors and POST /visitors with CORS restricted to the production origin.',
      'Database write uses atomic increment operations to prevent race conditions under concurrent requests.',
      'Automated smoke tests verify HTTP 200 response, JSON schema, and counter increment after deployment.',
    ],
    developmentProcess: [
      'Define infrastructure resources declaratively before creating console-only state.',
      'Implement unit tests for counter logic and API handler validation.',
      'Validate responsive and print layouts across desktop and mobile viewports.',
    ],
    deploymentProcess: [
      'Build frontend bundle with content-hashed assets.',
      'Sync dist/ output to cloud object storage with immutable cache headers for hashed assets and short TTL for index.html.',
      'Deploy serverless API container/function revision and verify health endpoint.',
    ],
    cicdPipeline: [
      'PR check: lint, TypeScript typecheck, unit tests, and Terraform plan.',
      'Merge to main: build assets, apply infrastructure changes, deploy API, run post-deploy smoke test.',
      'Cache invalidation for index.html after artifact upload.',
    ],
    securityConsiderations: [
      'Strict CORS allowlist scoped to the portfolio origin.',
      'HTTPS-only delivery with HSTS and security response headers.',
      'Rate limiting on POST /visitors to reduce counter inflation spam.',
      'Least-privilege IAM role granting the API access only to the counter table/document.',
    ],
    monitoringObservability: [
      'Structured JSON request logs with latency and status code.',
      'Uptime probe checking frontend root and API health endpoint.',
      'Error rate alert triggered on sustained 5xx responses.',
    ],
    costConsiderations: [
      'Scales to zero when idle; object storage and CDN egress remain minimal for portfolio traffic.',
      'Avoids always-on VM overhead for a low-throughput workload.',
    ],
    challengesAndLessons: [
      'Preventing stale index.html caching while keeping long-lived cache headers on hashed JS/CSS chunks.',
      'Handling race conditions cleanly with atomic database increments rather than read-modify-write.',
    ],
    architecture: {
      title: 'Cloud Resume Topology',
      description: 'Edge-cached static delivery coupled to a serverless visitor counter API.',
      nodes: [
        { id: 'client', label: 'Browser Client', sublabel: 'HTTPS', layer: 0, kind: 'client' },
        { id: 'cdn', label: 'CDN & DNS', sublabel: 'TLS / Cache', layer: 1, kind: 'edge' },
        { id: 'storage', label: 'Object Storage', sublabel: 'Static Bundle', layer: 2, kind: 'infra' },
        { id: 'api', label: 'Serverless API', sublabel: 'Visitor Counter', layer: 2, kind: 'compute' },
        { id: 'db', label: 'Managed DB', sublabel: 'Atomic Counter', layer: 3, kind: 'data' },
        { id: 'ci', label: 'GitHub Actions', sublabel: 'CI/CD + IaC', layer: 0, kind: 'ci' },
      ],
      edges: [
        { from: 'client', to: 'cdn', label: 'HTTPS' },
        { from: 'cdn', to: 'storage', label: 'Static' },
        { from: 'cdn', to: 'api', label: '/api' },
        { from: 'api', to: 'db', label: 'Increment' },
        { from: 'ci', to: 'storage', label: 'Deploy' },
        { from: 'ci', to: 'api', label: 'Release' },
      ],
    },
  },
  {
    slug: 'static-website-cloud-storage',
    title: 'Static Website on Cloud Storage',
    tagline: 'Minimal object-storage web hosting with lifecycle policies, TLS, and cache control.',
    description:
      'Hardened static website architecture built on cloud object storage with versioned releases, automated cache invalidation, and clean redirect/404 handling.',
    domain: 'Cloud',
    domains: ['Cloud', 'Infrastructure'],
    technologies: ['Cloud Storage', 'Cloudflare DNS', 'HTTPS', 'IAM', 'GitHub Actions'],
    status: 'Planned',
    featured: false,
    isCloudDevOps: true,
    problemStatement:
      'Host static web assets reliably without provisioning or patching application servers.',
    solution:
      'Object storage bucket configured behind an edge proxy with strict content-type metadata, immutable asset caching, and automated deployment syncs.',
    implementationDetails: [
      'Separate cache-control policies for index.html (no-cache / short max-age) and fingerprinted assets.',
      'Dedicated SPA fallback routing and custom 404 response page.',
      'Bucket versioning enabled for fast rollback to prior releases.',
    ],
    developmentProcess: [
      'Configure bucket layout and public-read scoping or origin access identity.',
      'Verify MIME types for SVG, WOFF2, JS, and CSS artifacts.',
    ],
    deploymentProcess: [
      'Compile production bundle.',
      'Upload changed objects and remove obsolete files only after verifying the new index.html.',
    ],
    cicdPipeline: [
      'Build verification on pull requests.',
      'OIDC-authenticated bucket sync on main branch merges.',
    ],
    securityConsiderations: [
      'No static long-lived storage keys stored in CI secrets when workload identity/OIDC is available.',
      'Strict security headers injected at the CDN edge.',
    ],
    monitoringObservability: [
      'CDN HTTP status distribution and cache hit ratio.',
      'Synthetic uptime checks against root path and favicon.',
    ],
    costConsiderations: [
      'Zero compute cost; predictable storage and bandwidth pricing.',
    ],
    challengesAndLessons: [
      'Configuring proper SPA fallback routes without breaking 404 semantics for missing static assets.',
    ],
    architecture: {
      title: 'Static Storage Hosting',
      description: 'Low-overhead static delivery with versioned rollback capability.',
      nodes: [
        { id: 'user', label: 'Visitor', layer: 0, kind: 'client' },
        { id: 'edge', label: 'Edge Proxy / CDN', sublabel: 'TLS + Headers', layer: 1, kind: 'edge' },
        { id: 'bucket', label: 'Storage Bucket', sublabel: 'Versioned Assets', layer: 2, kind: 'infra' },
        { id: 'ci', label: 'GitHub Actions', sublabel: 'OIDC Sync', layer: 0, kind: 'ci' },
      ],
      edges: [
        { from: 'user', to: 'edge' },
        { from: 'edge', to: 'bucket', label: 'Origin Fetch' },
        { from: 'ci', to: 'bucket', label: 'Upload' },
      ],
    },
  },
  {
    slug: 'docker-cloud-run-deployment',
    title: 'Docker Deployment on Cloud Run',
    tagline: 'Multi-stage containerized web service with non-root runtime and scale-to-zero.',
    description:
      'Production container workflow packaging an application via multi-stage Docker builds, pushed to a private registry, and deployed to Google Cloud Run with revision traffic control.',
    domain: 'DevOps',
    domains: ['DevOps', 'Cloud', 'Infrastructure'],
    technologies: ['Docker', 'Google Cloud Run', 'Artifact Registry', 'GitHub Actions', 'Nginx'],
    status: 'Ongoing',
    featured: true,
    isCloudDevOps: true,
    problemStatement:
      'Run portable, reproducible web workloads in the cloud with minimal operational overhead and strict runtime security.',
    solution:
      'Multi-stage Dockerfile separating build toolchains from a lean runtime image, deployed as immutable Cloud Run revisions with health probes.',
    implementationDetails: [
      'Builder stage compiles TypeScript and bundles static assets; runtime stage copies only compiled artifacts.',
      'Process runs as an unprivileged non-root user listening on the injected PORT variable.',
      'Health endpoint (/api/health) returns lightweight readiness status for startup and liveness checks.',
    ],
    developmentProcess: [
      'Local verification using docker build and docker run with resource limits.',
      '.dockerignore tuned to keep build contexts small and exclude secrets/node_modules.',
    ],
    deploymentProcess: [
      'Tag image with commit SHA rather than mutable :latest.',
      'Push to Artifact Registry and deploy a new Cloud Run revision with explicit CPU/memory limits.',
    ],
    cicdPipeline: [
      'Lint, typecheck, and unit tests run prior to container build.',
      'Container build + image vulnerability scan + deploy on merge to main.',
      'Post-deploy curl health check against the deployed revision URL.',
    ],
    securityConsiderations: [
      'Non-root user execution and read-only runtime filesystem where supported.',
      'Secrets injected from Secret Manager at runtime rather than baked into image layers.',
      'Pinned base image versions to avoid unexpected runtime drift.',
    ],
    monitoringObservability: [
      'Request latency percentiles, container cold start metrics, and instance count.',
      'Centralized stdout/stderr structured logging.',
    ],
    costConsiderations: [
      'min-instances=0 eliminates idle billing; concurrency tuned to maximize per-container throughput.',
    ],
    challengesAndLessons: [
      'Ensuring graceful SIGTERM handling so in-flight HTTP requests finish cleanly during revision rollouts.',
    ],
    architecture: {
      title: 'Cloud Run Container Pipeline',
      description: 'Immutable SHA-tagged container builds deployed to managed serverless compute.',
      nodes: [
        { id: 'dev', label: 'Git Repository', sublabel: 'main / dev', layer: 0, kind: 'ci' },
        { id: 'gha', label: 'GitHub Actions', sublabel: 'Test & Build', layer: 1, kind: 'ci' },
        { id: 'reg', label: 'Artifact Registry', sublabel: 'SHA Image', layer: 2, kind: 'infra' },
        { id: 'cr', label: 'Cloud Run', sublabel: 'Non-root Container', layer: 2, kind: 'compute' },
        { id: 'sec', label: 'Secret Manager', sublabel: 'Runtime Env', layer: 3, kind: 'data' },
      ],
      edges: [
        { from: 'dev', to: 'gha' },
        { from: 'gha', to: 'reg', label: 'Push' },
        { from: 'reg', to: 'cr', label: 'Deploy Revision' },
        { from: 'sec', to: 'cr', label: 'Inject' },
      ],
    },
  },
  {
    slug: 'serverless-functions-cloud-run',
    title: 'Serverless Functions on Cloud Run',
    tagline: 'Event-driven and HTTP serverless endpoints packaged as lightweight services.',
    description:
      'Focused HTTP/event functions deployed on Cloud Run for background processing, webhook ingestion, and lightweight API endpoints without managing servers.',
    domain: 'Cloud',
    domains: ['Cloud', 'Software', 'DevOps'],
    technologies: ['Cloud Run', 'Node.js / Python', 'Pub/Sub', 'Terraform', 'Structured Logging'],
    status: 'Planned',
    featured: false,
    isCloudDevOps: true,
    problemStatement:
      'Process sporadic HTTP webhooks and asynchronous jobs reliably while keeping idle cost near zero.',
    solution:
      'Stateless, idempotent function handlers with explicit timeout budgets, schema validation, and structured error reporting.',
    implementationDetails: [
      'Input payload validation rejects malformed requests early with HTTP 400.',
      'Idempotency keys prevent duplicate side effects on retried webhook deliveries.',
      'Graceful dead-letter handling for persistent downstream failures.',
    ],
    developmentProcess: [
      'Unit-test handlers with synthetic HTTP and event payloads locally.',
      'Document request/response contracts with TypeScript interfaces.',
    ],
    deploymentProcess: [
      'Deploy service revision with scoped service account and explicit max-instances cap.',
    ],
    cicdPipeline: [
      'Automated test suite and static checks on PRs.',
      'Versioned deployment with automated rollback on failed smoke test.',
    ],
    securityConsiderations: [
      'HMAC signature verification or IAM authentication on incoming triggers.',
      'Explicit max-instances limit prevents runaway billing under unexpected spikes.',
    ],
    monitoringObservability: [
      'Correlation IDs propagated across logs.',
      'Metrics for invocation count, error count, and execution duration.',
    ],
    costConsiderations: [
      'Billed per request execution time; ideal for intermittent workloads.',
    ],
    challengesAndLessons: [
      'Designing handlers to be strictly idempotent because at-least-once delivery is the norm in event systems.',
    ],
    architecture: {
      title: 'Serverless Event Flow',
      description: 'Stateless HTTP and queued event execution on Cloud Run.',
      nodes: [
        { id: 'trigger', label: 'HTTP / Event Source', layer: 0, kind: 'edge' },
        { id: 'fn', label: 'Cloud Run Function', sublabel: 'Idempotent Handler', layer: 1, kind: 'compute' },
        { id: 'dlq', label: 'Dead Letter Queue', sublabel: 'Failed Events', layer: 2, kind: 'infra' },
        { id: 'obs', label: 'Logging & Metrics', layer: 2, kind: 'service' },
      ],
      edges: [
        { from: 'trigger', to: 'fn', label: 'Invoke' },
        { from: 'fn', to: 'dlq', label: 'On Failure' },
        { from: 'fn', to: 'obs', label: 'Emit Logs' },
      ],
    },
  },
  {
    slug: 'kubernetes-minikube',
    title: 'Kubernetes with Minikube',
    tagline: 'Local single-node cluster lab for manifests, services, probes, and rolling updates.',
    description:
      'Hands-on Kubernetes environment using Minikube to validate Deployments, ClusterIP/NodePort Services, ConfigMaps, Secrets, readiness probes, and Ingress routing locally.',
    domain: 'Infrastructure',
    domains: ['Infrastructure', 'DevOps', 'Cloud'],
    technologies: ['Kubernetes', 'Minikube', 'Docker', 'kubectl', 'YAML'],
    status: 'Planned',
    featured: false,
    isCloudDevOps: true,
    problemStatement:
      'Test Kubernetes workload behavior, rollout strategies, and resource limits before deploying to managed cloud clusters.',
    solution:
      'Declarative manifests applied to a reproducible Minikube cluster covering namespaces, resource requests/limits, probes, and rolling update strategies.',
    implementationDetails: [
      'Explicit CPU and memory requests/limits on every Pod template.',
      'Readiness and liveness HTTP probes prevent traffic routing to unready containers.',
      'ConfigMaps separate non-sensitive configuration from container images.',
    ],
    developmentProcess: [
      'Validate manifests using dry-run client checks and schema inspection.',
      'Simulate pod crashes and rolling updates to observe traffic continuity.',
    ],
    deploymentProcess: [
      'Build image into Minikube Docker daemon or local registry.',
      'Apply manifests sequentially via kubectl apply -f k8s/.',
    ],
    cicdPipeline: [
      'Manifest linting and dry-run validation in CI before merge.',
    ],
    securityConsiderations: [
      'Avoid running containers as root; drop unnecessary Linux capabilities.',
      'Never commit real Secret values in plain YAML manifests.',
    ],
    monitoringObservability: [
      'metrics-server enabled in Minikube for kubectl top pods/nodes inspection.',
      'Structured pod logs inspected via kubectl logs.',
    ],
    challengesAndLessons: [
      'Accurate resource requests are essential; missing CPU requests prevent HorizontalPodAutoscaler from calculating utilization.',
    ],
    architecture: {
      title: 'Local Minikube Topology',
      description: 'Single-node cluster validating production manifest patterns.',
      nodes: [
        { id: 'ing', label: 'Ingress Controller', layer: 0, kind: 'edge' },
        { id: 'svc', label: 'ClusterIP Service', sublabel: 'Load Balancing', layer: 1, kind: 'service' },
        { id: 'pod1', label: 'Pod Replica A', sublabel: 'Probes + Limits', layer: 2, kind: 'compute' },
        { id: 'pod2', label: 'Pod Replica B', sublabel: 'Probes + Limits', layer: 2, kind: 'compute' },
        { id: 'cfg', label: 'ConfigMap / Secret', layer: 3, kind: 'data' },
      ],
      edges: [
        { from: 'ing', to: 'svc' },
        { from: 'svc', to: 'pod1' },
        { from: 'svc', to: 'pod2' },
        { from: 'cfg', to: 'pod1' },
        { from: 'cfg', to: 'pod2' },
      ],
    },
  },
  {
    slug: 'terraform-iac',
    title: 'Terraform Infrastructure as Code',
    tagline: 'Modular, reproducible cloud provisioning with remote state and plan checks.',
    description:
      'Infrastructure-as-Code workflow structuring cloud networking, IAM, storage, and compute into reusable Terraform modules with environment separation and PR plan reviews.',
    domain: 'Infrastructure',
    domains: ['Infrastructure', 'DevOps', 'Cloud'],
    technologies: ['Terraform', 'Google Cloud', 'Remote State', 'GitHub Actions', 'IAM'],
    status: 'Ongoing',
    featured: true,
    isCloudDevOps: true,
    problemStatement:
      'Eliminate manual console drift and make infrastructure changes reviewable, repeatable, and auditable.',
    solution:
      'Parameterized Terraform modules with remote state locking, environment-scoped variable files, and automated fmt/validate/plan gates in pull requests.',
    implementationDetails: [
      'Remote backend with state locking prevents concurrent corruption.',
      'Outputs expose non-sensitive resource identifiers cleanly to CI pipelines.',
      'Strict separation between dev and prod state files.',
    ],
    developmentProcess: [
      'Run terraform fmt and terraform validate locally prior to opening PRs.',
      'Review plan diffs carefully for unintended resource replacements.',
    ],
    deploymentProcess: [
      'Automated apply executed only from protected main branch after review.',
    ],
    cicdPipeline: [
      'PR: terraform fmt -check, terraform validate, terraform plan.',
      'Main: terraform apply -auto-approve on approved plan.',
    ],
    securityConsiderations: [
      'Remote state encrypted at rest and never committed to git.',
      'Sensitive variables marked sensitive = true and sourced from CI secret stores.',
    ],
    monitoringObservability: [
      'Scheduled drift detection plan alerts when live cloud state diverges from code.',
    ],
    costConsiderations: [
      'Explicit machine sizes, retention policies, and budget alerts codified in modules.',
    ],
    challengesAndLessons: [
      'Structuring modules with clear boundaries keeps state blast radius small during refactors.',
    ],
    architecture: {
      title: 'Terraform Provisioning Flow',
      description: 'Version-controlled modules synced against remote locked state.',
      nodes: [
        { id: 'hcl', label: 'Terraform Modules', sublabel: 'HCL in Git', layer: 0, kind: 'ci' },
        { id: 'ci', label: 'CI Plan Gate', sublabel: 'fmt / validate / plan', layer: 1, kind: 'ci' },
        { id: 'state', label: 'Remote State', sublabel: 'Encrypted + Locked', layer: 2, kind: 'data' },
        { id: 'cloud', label: 'Cloud Resources', sublabel: 'IAM / Compute / Storage', layer: 2, kind: 'infra' },
      ],
      edges: [
        { from: 'hcl', to: 'ci' },
        { from: 'ci', to: 'state', label: 'Lock / Read' },
        { from: 'ci', to: 'cloud', label: 'Apply' },
      ],
    },
  },
  {
    slug: 'github-actions-cicd',
    title: 'GitHub Actions CI/CD',
    tagline: 'Branch-protected automation covering lint, typecheck, test, build, and deploy.',
    description:
      'Reusable CI/CD pipeline architecture enforcing quality gates on pull requests and automated SHA-versioned deployments with post-deploy health verification on main.',
    domain: 'DevOps',
    domains: ['DevOps', 'Software', 'Infrastructure'],
    technologies: ['GitHub Actions', 'Docker', 'TypeScript', 'Vitest', 'OIDC'],
    status: 'Ongoing',
    featured: false,
    isCloudDevOps: true,
    problemStatement:
      'Prevent broken builds, type regressions, and unverified manual deployments from reaching production.',
    solution:
      'Two-stage workflow separating fast PR verification from protected production deployment with concurrency groups and smoke checks.',
    implementationDetails: [
      'Concurrency control cancels redundant in-flight PR runs automatically.',
      'Minimal GITHUB_TOKEN permissions declared per job.',
      'Post-deploy health endpoint check fails the workflow if the new release is unhealthy.',
    ],
    developmentProcess: [
      'Maintain dev branch for integration work and main strictly for verified production releases.',
    ],
    deploymentProcess: [
      'Merge to main triggers build, image/artifact push, deployment, and HTTP health verification.',
    ],
    cicdPipeline: [
      'Install (npm ci) -> Typecheck -> Unit Tests -> Production Build -> Security Audit -> Deploy.',
    ],
    securityConsiderations: [
      'No secrets echoed into workflow logs.',
      'Pinned action versions and least-privilege workflow permissions.',
    ],
    monitoringObservability: [
      'Workflow status badges and deployment duration tracking.',
    ],
    challengesAndLessons: [
      'Keeping PR checks fast with dependency caching improves engineering velocity without skipping verification.',
    ],
    architecture: {
      title: 'CI/CD Pipeline Stages',
      description: 'Automated verification gate leading to protected production rollout.',
      nodes: [
        { id: 'pr', label: 'Pull Request', sublabel: 'dev -> main', layer: 0, kind: 'ci' },
        { id: 'verify', label: 'Verify Job', sublabel: 'Typecheck + Test + Build', layer: 1, kind: 'ci' },
        { id: 'sec', label: 'Audit Gate', sublabel: 'Deps / Scan', layer: 1, kind: 'service' },
        { id: 'deploy', label: 'Deploy Job', sublabel: 'Cloud Run / Storage', layer: 2, kind: 'compute' },
        { id: 'probe', label: 'Health Check', sublabel: 'HTTP 200 Verify', layer: 3, kind: 'edge' },
      ],
      edges: [
        { from: 'pr', to: 'verify' },
        { from: 'pr', to: 'sec' },
        { from: 'verify', to: 'deploy', label: 'On main' },
        { from: 'sec', to: 'deploy' },
        { from: 'deploy', to: 'probe' },
      ],
    },
  },
  {
    slug: 'serverless-resume-cicd',
    title: 'Serverless Resume with CI/CD',
    tagline: 'Automated resume delivery pipeline combining static builds, API tests, and rollouts.',
    description:
      'Production-focused iteration of the serverless resume architecture adding automated contract testing, preview environments on pull requests, and zero-downtime deployment.',
    domain: 'DevOps',
    domains: ['DevOps', 'Cloud', 'Software'],
    technologies: ['GitHub Actions', 'Cloud Run', 'Terraform', 'Vite', 'TypeScript'],
    status: 'Planned',
    featured: false,
    isCloudDevOps: true,
    problemStatement:
      'Treat a personal resume and portfolio as a real software product with reproducible builds and verifiable deployments.',
    solution:
      'Single-source structured resume data rendered to both web and printable PDF views, deployed continuously with automated smoke tests.',
    implementationDetails: [
      'Typed data source ensures web resume and printable layout stay synchronized.',
      'Health endpoint verifies API availability immediately after rollout.',
    ],
    developmentProcess: [
      'Edit structured data -> inspect print preview -> open PR -> merge after checks pass.',
    ],
    deploymentProcess: [
      'Automated static asset build and serverless API deployment triggered on merge to main.',
    ],
    cicdPipeline: [
      'Build -> Unit tests -> Deploy -> Smoke test.',
    ],
    securityConsiderations: [
      'Input validation and rate limiting on public API endpoints.',
      'No personal credentials or private contact data stored in public repos unintentionally.',
    ],
    monitoringObservability: [
      'Synthetic endpoint checks and structured server logs.',
    ],
    challengesAndLessons: [
      'CSS print stylesheets require explicit testing in browser print preview to prevent clipped borders or dark-background ink waste.',
    ],
    architecture: {
      title: 'Serverless Resume Delivery',
      description: 'Typed resume data built and deployed continuously via GitHub Actions.',
      nodes: [
        { id: 'data', label: 'Resume Data', sublabel: 'TypeScript', layer: 0, kind: 'data' },
        { id: 'ci', label: 'GitHub Actions', sublabel: 'Build & Test', layer: 1, kind: 'ci' },
        { id: 'web', label: 'Static Hosting', sublabel: 'Web + Print PDF', layer: 2, kind: 'edge' },
        { id: 'api', label: 'Serverless API', sublabel: 'Metrics', layer: 2, kind: 'compute' },
      ],
      edges: [
        { from: 'data', to: 'ci' },
        { from: 'ci', to: 'web' },
        { from: 'ci', to: 'api' },
      ],
    },
  },
  {
    slug: 'kubernetes-autoscaling-app',
    title: 'Kubernetes Autoscaling Application',
    tagline: 'HorizontalPodAutoscaler workload reacting to CPU utilization and load spikes.',
    description:
      'Containerized service deployed with Kubernetes HPA, resource requests, readiness probes, and graceful termination—modeled interactively in the Engineering Playground.',
    domain: 'Infrastructure',
    domains: ['Infrastructure', 'DevOps', 'Cloud'],
    technologies: ['Kubernetes', 'HPA', 'metrics-server', 'Docker', 'Load Testing'],
    status: 'Simulation',
    featured: true,
    isCloudDevOps: true,
    problemStatement:
      'Maintain stable latency under fluctuating traffic without over-provisioning idle replicas continuously.',
    solution:
      'HorizontalPodAutoscaler targeting average CPU utilization across pods with defined min/max replicas, stabilization windows, and graceful scale-down.',
    implementationDetails: [
      'HPA formula: desiredReplicas = ceil(currentReplicas * (currentMetricValue / desiredMetricValue)).',
      'Scale-down stabilization window prevents rapid thrashing when traffic fluctuates.',
      'Interactive browser simulation included in /playground (explicitly labeled as simulated).',
    ],
    developmentProcess: [
      'Baseline single-pod CPU throughput under synthetic request profiles.',
      'Tune CPU requests and target utilization thresholds to balance cost and headroom.',
    ],
    deploymentProcess: [
      'Apply Deployment, Service, and HorizontalPodAutoscaler manifests.',
      'Verify metrics-server reports live pod CPU utilization before running load tests.',
    ],
    cicdPipeline: [
      'Container image build, manifest validation, and rolling update rollout.',
    ],
    securityConsiderations: [
      'maxReplicas acts as a safety cap against unbounded cluster exhaustion.',
      'PodDisruptionBudget preserves minimum availability during node drains.',
    ],
    monitoringObservability: [
      'Track desired vs current replicas, average CPU utilization, and HTTP p95 latency.',
    ],
    costConsiderations: [
      'Right-sizing minReplicas reduces baseline compute spend while keeping burst capacity available.',
    ],
    challengesAndLessons: [
      'Cold container startup time delays effective capacity; readiness probes must pass before traffic arrives.',
    ],
    architecture: {
      title: 'Kubernetes HPA Control Loop',
      description: 'Controller polls pod CPU metrics and reconciles Deployment replica count.',
      nodes: [
        { id: 'lb', label: 'Ingress / Load Balancer', layer: 0, kind: 'edge' },
        { id: 'svc', label: 'Kubernetes Service', layer: 1, kind: 'service' },
        { id: 'pods', label: 'Replica Pool (1..N)', sublabel: 'CPU Requests', layer: 2, kind: 'compute' },
        { id: 'ms', label: 'metrics-server', sublabel: 'Pod Metrics', layer: 3, kind: 'service' },
        { id: 'hpa', label: 'HPA Controller', sublabel: 'Scale Loop', layer: 3, kind: 'infra' },
      ],
      edges: [
        { from: 'lb', to: 'svc' },
        { from: 'svc', to: 'pods' },
        { from: 'pods', to: 'ms', label: 'Sample' },
        { from: 'ms', to: 'hpa', label: 'Utilization' },
        { from: 'hpa', to: 'pods', label: 'Reconcile' },
      ],
    },
  },
  {
    slug: 'cloud-hosted-rag-chatbot',
    title: 'Cloud-Hosted RAG Chatbot',
    tagline: 'Retrieval-Augmented Generation service grounding LLM answers in indexed documents.',
    description:
      'Production RAG pipeline combining document chunking, embedding generation, vector similarity search, grounded prompt construction, and containerized cloud deployment.',
    domain: 'AI',
    domains: ['AI', 'Cloud', 'Software'],
    technologies: ['Python', 'FastAPI', 'Vector Store', 'Docker', 'Cloud Run', 'RAG'],
    status: 'Planned',
    featured: true,
    isCloudDevOps: true,
    problemStatement:
      'Provide accurate, source-grounded answers over private or domain-specific technical documentation without hallucinating unsupported claims.',
    solution:
      'Ingestion pipeline chunks and embeds documents into a vector store; query service retrieves top-k relevant passages and injects citations into the LLM prompt.',
    implementationDetails: [
      'Chunking strategy balances semantic coherence with embedding token limits.',
      'Query handler returns answer text alongside explicit retrieved source identifiers.',
      'Fallback response returned when similarity scores fall below confidence threshold.',
    ],
    developmentProcess: [
      'Curate evaluation questions with expected source passages.',
      'Measure retrieval recall before tuning generation prompts.',
    ],
    deploymentProcess: [
      'Deploy inference/orchestration API as a stateless Cloud Run container.',
      'Run document re-indexing as a separate repeatable job.',
    ],
    cicdPipeline: [
      'Unit tests for chunker, prompt builder, and API validation; container build and deploy.',
    ],
    securityConsiderations: [
      'Prompt-injection mitigation via strict system/context separation.',
      'Rate limiting and request size limits protect LLM API spend.',
      'API keys stored exclusively in server-side secret storage.',
    ],
    monitoringObservability: [
      'Track retrieval latency, generation latency, token usage, and fallback frequency.',
    ],
    costConsiderations: [
      'Cache frequent embeddings and constrain context window size to manage per-query cost.',
    ],
    challengesAndLessons: [
      'Most answer quality issues originate from poor chunking or missing metadata filters during retrieval rather than the LLM itself.',
    ],
    architecture: {
      title: 'RAG Inference Architecture',
      description: 'Document ingestion and grounded retrieval-augmented query path.',
      nodes: [
        { id: 'docs', label: 'Knowledge Base', sublabel: 'Docs / Notes', layer: 0, kind: 'data' },
        { id: 'ingest', label: 'Chunk & Embed', sublabel: 'Index Job', layer: 1, kind: 'compute' },
        { id: 'vec', label: 'Vector Store', sublabel: 'Embeddings', layer: 2, kind: 'data' },
        { id: 'api', label: 'RAG API', sublabel: 'Cloud Run', layer: 1, kind: 'compute' },
        { id: 'llm', label: 'LLM Provider', sublabel: 'Grounded Prompt', layer: 2, kind: 'service' },
        { id: 'ui', label: 'Web Client', sublabel: 'Cited Response', layer: 0, kind: 'client' },
      ],
      edges: [
        { from: 'docs', to: 'ingest' },
        { from: 'ingest', to: 'vec', label: 'Upsert' },
        { from: 'ui', to: 'api', label: 'Query' },
        { from: 'api', to: 'vec', label: 'Top-k Search' },
        { from: 'api', to: 'llm', label: 'Context + Query' },
      ],
    },
  },
  {
    slug: 'robotics-kinematics-sandbox',
    title: 'Browser Robotics Control Lab',
    tagline: 'Interactive 2-link planar arm forward kinematics playground in TypeScript.',
    description:
      'Real-time geometric robotics simulation computing forward kinematics, end-effector coordinates, and joint constraint telemetry directly in the browser.',
    domain: 'Robotics',
    domains: ['Robotics', 'Software'],
    technologies: ['TypeScript', 'React', 'SVG', 'Forward Kinematics', 'Framer Motion'],
    status: 'Simulation',
    featured: true,
    isCloudDevOps: false,
    problemStatement:
      'Make robotic arm joint transformations and workspace reach intuitive without requiring physical hardware or ROS installed locally.',
    solution:
      'Deterministic 2D/3-joint forward kinematics solver with live angle controls, workspace envelope visualization, and end-effector coordinate readout.',
    implementationDetails: [
      'Computes cumulative joint angles and end-effector (x, y) pose in real time.',
      'Preset poses demonstrate stowed, reach, inspection, and overhead configurations.',
    ],
    developmentProcess: [
      'Verify trigonometric joint equations against known right-angle test cases.',
    ],
    deploymentProcess: [
      'Bundled natively as a lazy-loaded frontend route inside this portfolio.',
    ],
    cicdPipeline: [
      'Kinematics math covered by Vitest unit tests executed in CI.',
    ],
    securityConsiderations: [
      'Pure client-side computation with zero privileged external calls.',
    ],
    monitoringObservability: [
      'No telemetry required; deterministic client-side simulation.',
    ],
    challengesAndLessons: [
      'Ensuring SVG coordinate inversion (y-down screen vs y-up Cartesian) matches standard robotics conventions.',
    ],
    architecture: {
      title: 'Kinematics Simulation Loop',
      description: 'Real-time angle state drives pure solver and SVG renderer.',
      nodes: [
        { id: 'ctrl', label: 'Joint Controls', sublabel: 'θ₁, θ₂, θ₃', layer: 0, kind: 'client' },
        { id: 'solver', label: 'FK Solver', sublabel: 'Pure Math Module', layer: 1, kind: 'compute' },
        { id: 'view', label: 'SVG Manipulator', sublabel: 'Workspace Render', layer: 2, kind: 'edge' },
      ],
      edges: [
        { from: 'ctrl', to: 'solver' },
        { from: 'solver', to: 'view' },
      ],
    },
  },
  {
    slug: 'iot-edge-telemetry-gateway',
    title: 'IoT Edge Telemetry Gateway',
    tagline: 'Raspberry Pi edge ingestion bridging sensors to cloud storage securely.',
    description:
      'Reference IoT architecture for collecting local sensor readings, buffering intermittently offline, and forwarding telemetry over encrypted channels with zero inbound router ports.',
    domain: 'IoT',
    domains: ['IoT', 'Infrastructure', 'Cloud'],
    technologies: ['Raspberry Pi 5', 'Docker', 'MQTT', 'Cloudflare Tunnel', 'Linux'],
    status: 'Planned',
    featured: false,
    isCloudDevOps: false,
    problemStatement:
      'Expose safe observability and ingest telemetry from home/lab hardware without opening firewall ports or exposing private network details.',
    solution:
      'Outbound-only encrypted tunnel combined with local ring-buffer storage so transient WAN outages do not drop sensor readings.',
    implementationDetails: [
      'No private IP addresses, SSH endpoints, or administrative panels are exposed publicly.',
      'Health summaries expose only sanitized aggregate status.',
    ],
    developmentProcess: [
      'Containerize collector service with explicit restart policies.',
    ],
    deploymentProcess: [
      'Deploy via Docker Compose on Raspberry Pi 5 with pinned image tags.',
    ],
    cicdPipeline: [
      'Automated build and container verification before pulling to edge host.',
    ],
    securityConsiderations: [
      'Zero inbound port forwarding on local network.',
      'Strict separation between public status endpoints and internal management services.',
    ],
    monitoringObservability: [
      'Heartbeat checks verify collector liveness and buffer depth.',
    ],
    challengesAndLessons: [
      'Designing store-and-forward queues ensures resilience across home ISP disconnects.',
    ],
    architecture: {
      title: 'Edge IoT Telemetry Path',
      description: 'Outbound-only encrypted path from local sensors to cloud observability.',
      nodes: [
        { id: 'sens', label: 'Local Sensors', sublabel: 'Telemetry', layer: 0, kind: 'sensor' },
        { id: 'rpi', label: 'Edge Node', sublabel: 'Raspberry Pi 5', layer: 1, kind: 'compute' },
        { id: 'buf', label: 'Local Buffer', sublabel: 'Offline Queue', layer: 2, kind: 'data' },
        { id: 'tun', label: 'Encrypted Tunnel', sublabel: 'Outbound Only', layer: 2, kind: 'edge' },
      ],
      edges: [
        { from: 'sens', to: 'rpi' },
        { from: 'rpi', to: 'buf' },
        { from: 'rpi', to: 'tun' },
      ],
    },
  },
];

export const ALL_FILTER_DOMAINS = [
  'All',
  'AI',
  'Cloud',
  'DevOps',
  'Robotics',
  'Software',
  'IoT',
  'Infrastructure',
] as const;

export function getProjectBySlug(slug: string): ProjectRecord | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
