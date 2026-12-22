import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PROJECTS } from '@/data/projects';
import { ProjectCard } from '@/components/common/ProjectCard';
import { PageMeta } from '@/components/common/PageMeta';

export function CloudDevOpsPage() {
  const cloudProjects = PROJECTS.filter((p) => p.isCloudDevOps);

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta
        title="Cloud & DevOps — Job F C"
        description="Dedicated showcase of cloud engineering, containerization, Kubernetes, Terraform, CI/CD, and cloud-hosted RAG architectures."
      />

      <div className="flex flex-col justify-between gap-6 border-b border-[#1a1a1f] pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
            Cloud &amp; DevOps Showcase
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-white">
            Infrastructure, CI/CD &amp; cloud systems
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a1a1aa]">
            Each blueprint includes an interactive architecture diagram, deployment workflow, CI/CD
            pipeline, security posture, observability notes, and cost considerations.
          </p>
        </div>

        <Link
          to="/playground"
          className="inline-flex shrink-0 items-center gap-2 border border-[#24242b] bg-[#0a0a0c] px-4 py-2 text-xs font-medium text-white transition hover:border-[#3b82f6]"
        >
          Try HPA Simulator <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {cloudProjects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}
