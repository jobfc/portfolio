import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Cloud, FlaskConical, Server } from 'lucide-react';
import { SteppedHero } from '@/components/home/SteppedHero';
import { LiveStatsSection } from '@/components/home/LiveStatsSection';
import { ProjectCard } from '@/components/common/ProjectCard';
import { PageMeta } from '@/components/common/PageMeta';
import { PROJECTS } from '@/data/projects';
import { LAB_ENTRIES } from '@/data/lab';
import { SITE_PROFILE } from '@/data/profile';
import { trackPortfolioVisit } from '@/lib/api';

const HOME_FILTERS = ['All', 'AI', 'Cloud', 'DevOps', 'Robotics', 'Software', 'IoT'] as const;

export function HomePage() {
  const [filter, setFilter] = useState<(typeof HOME_FILTERS)[number]>('All');

  useEffect(() => {
    try {
      if (!window.sessionStorage.getItem('portfolio_visit_pinged')) {
        window.sessionStorage.setItem('portfolio_visit_pinged', '1');
        void trackPortfolioVisit();
      }
    } catch {
      void trackPortfolioVisit();
    }
  }, []);

  const featured = PROJECTS.filter((p) => {
    if (filter === 'All') return p.featured;
    return p.domain === filter || p.domains.includes(filter);
  }).slice(0, 6);

  return (
    <>
      <PageMeta
        title="Job F C — Robotics, AI, Cloud & Systems Engineering"
        description={SITE_PROFILE.supportingDescription}
      />

      <SteppedHero />

      {/* Featured Engineering Projects */}
      <section className="border-t border-[#1a1a1f] bg-[#050505] py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
                Featured Systems &amp; Blueprints
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
                Selected engineering work
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter projects">
              {HOME_FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={filter === item}
                  onClick={() => setFilter(item)}
                  className={`border px-3 py-1.5 font-mono text-[11px] transition ${
                    filter === item
                      ? 'border-[#3b82f6] bg-[#3b82f6]/10 text-white'
                      : 'border-[#1f1f26] bg-[#09090b] text-[#8a8a93] hover:border-[#32323c] hover:text-white'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 border border-[#24242b] bg-[#0a0a0c] px-5 py-2.5 text-xs font-medium text-white transition hover:border-[#3b82f6]/60"
            >
              View All {PROJECTS.length} Projects
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <LiveStatsSection />

      {/* Interactive Engineering Capabilities Strip */}
      <section className="border-t border-[#1a1a1f] bg-[#050505] py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
              Interactive Engineering Studio
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
              Beyond static case studies
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#a1a1aa]">
              Explore live browser simulations, documented lab notebooks, cloud infrastructure
              blueprints, and self-hosted homelab architecture.
            </p>
          </div>

          <div className="mt-10 grid gap-px border border-[#1a1a1f] bg-[#1a1a1f] md:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/playground"
              className="group flex flex-col justify-between bg-[#08080a] p-6 transition hover:bg-[#0c0c10]"
            >
              <div>
                <Cpu className="h-5 w-5 text-[#93c5fd]" />
                <h3 className="mt-4 font-display text-lg font-medium text-white">
                  Interactive Playground
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#8a8a93]">
                  Kubernetes HPA autoscaling simulator, 3-DOF robotic arm kinematics solver, and
                  cloud topology inspector.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1 font-mono text-[11px] text-[#a1a1aa] transition group-hover:text-white">
                Launch demos <ArrowRight className="h-3 w-3" />
              </span>
            </Link>

            <Link
              to="/cloud"
              className="group flex flex-col justify-between bg-[#08080a] p-6 transition hover:bg-[#0c0c10]"
            >
              <div>
                <Cloud className="h-5 w-5 text-[#3b82f6]" />
                <h3 className="mt-4 font-display text-lg font-medium text-white">
                  Cloud &amp; DevOps
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#8a8a93]">
                  10 dedicated blueprints covering Cloud Run, Terraform, Kubernetes, CI/CD, and
                  cloud-hosted RAG.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1 font-mono text-[11px] text-[#a1a1aa] transition group-hover:text-white">
                Inspect architectures <ArrowRight className="h-3 w-3" />
              </span>
            </Link>

            <Link
              to="/lab"
              className="group flex flex-col justify-between bg-[#08080a] p-6 transition hover:bg-[#0c0c10]"
            >
              <div>
                <FlaskConical className="h-5 w-5 text-[#8b5cf6]" />
                <h3 className="mt-4 font-display text-lg font-medium text-white">
                  Engineering Lab
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#8a8a93]">
                  {LAB_ENTRIES.length} structured notebook entries spanning robotics, AI, IoT,
                  infrastructure, and research.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1 font-mono text-[11px] text-[#a1a1aa] transition group-hover:text-white">
                Open archive <ArrowRight className="h-3 w-3" />
              </span>
            </Link>

            <Link
              to="/homelab"
              className="group flex flex-col justify-between bg-[#08080a] p-6 transition hover:bg-[#0c0c10]"
            >
              <div>
                <Server className="h-5 w-5 text-[#10b981]" />
                <h3 className="mt-4 font-display text-lg font-medium text-white">
                  Homelab
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#8a8a93]">
                  Public-safe overview of Raspberry Pi 5 hosting, Docker orchestration, and
                  outbound Cloudflare Tunnel exposure.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1 font-mono text-[11px] text-[#a1a1aa] transition group-hover:text-white">
                View setup <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
