import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Github, ShieldCheck } from 'lucide-react';
import { getProjectBySlug } from '@/data/projects';
import { ArchitectureDiagramView } from '@/components/common/ArchitectureDiagramView';
import { PageMeta } from '@/components/common/PageMeta';

function DetailSection({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="border border-[#1a1a1f] bg-[#08080a] p-5">
      <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#d4d4d8]">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span className="mt-2 h-1 w-1 shrink-0 bg-[#3b82f6]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = slug ? getProjectBySlug(slug) : undefined;

  if (!project) {
    return (
      <div className="mx-auto max-w-4xl px-5 pb-24 pt-32 text-center sm:px-8">
        <PageMeta title="Project Not Found — Job F C" />
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#71717a]">404</p>
        <h1 className="mt-3 font-display text-3xl font-medium text-white">Project not found</h1>
        <Link
          to="/projects"
          className="mt-6 inline-flex items-center gap-2 border border-[#24242b] bg-[#0a0a0c] px-4 py-2 text-xs text-white hover:border-[#3b82f6]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta title={`${project.title} — Job F C`} description={project.description} />

      <Link
        to={project.isCloudDevOps ? '/cloud' : '/projects'}
        className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#71717a] transition hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {project.isCloudDevOps ? 'Back to Cloud & DevOps' : 'Back to Projects'}
      </Link>

      <header className="mt-6 border-b border-[#1a1a1f] pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="border border-[#24242b] bg-[#0a0a0c] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#a1a1aa]">
            {project.domain}
          </span>
          <span className="border border-[#3b82f6]/30 bg-[#3b82f6]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#93c5fd]">
            {project.status}
          </span>
        </div>

        <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-white">
          {project.title}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#a1a1aa]">
          {project.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="border border-[#1f1f26] bg-[#0d0d11] px-2.5 py-1 font-mono text-[11px] text-[#d4d4d8]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#f5f5f7] px-4 py-2 text-xs font-medium text-[#050505] hover:bg-white"
            >
              <Github className="h-3.5 w-3.5" /> View Source
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 border border-[#24242b] bg-[#0a0a0c] px-4 py-2 font-mono text-[11px] text-[#71717a]">
              <Github className="h-3.5 w-3.5" /> Repository URL not configured
            </span>
          )}

          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-[#3b82f6]/50 bg-[#3b82f6]/10 px-4 py-2 text-xs font-medium text-white hover:bg-[#3b82f6]/20"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Live Deployment
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 border border-[#1a1a1f] bg-[#08080a] px-4 py-2 font-mono text-[11px] text-[#52525b]">
              Live demo URL not configured
            </span>
          )}
        </div>
      </header>

      <div className="mt-8 space-y-6">
        <ArchitectureDiagramView diagram={project.architecture} />

        <div className="grid gap-5 md:grid-cols-2">
          <div className="border border-[#1a1a1f] bg-[#08080a] p-5">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
              Problem Statement
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#d4d4d8]">
              {project.problemStatement}
            </p>
          </div>
          <div className="border border-[#1a1a1f] bg-[#08080a] p-5">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
              Solution Architecture
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#d4d4d8]">{project.solution}</p>
          </div>
        </div>

        <DetailSection title="Implementation Details" items={project.implementationDetails} />

        <div className="grid gap-5 md:grid-cols-2">
          <DetailSection title="Development Process" items={project.developmentProcess} />
          <DetailSection title="Deployment Process" items={project.deploymentProcess} />
        </div>

        <DetailSection title="CI/CD Pipeline" items={project.cicdPipeline} />

        <div className="grid gap-5 md:grid-cols-2">
          <div className="border border-[#1a1a1f] bg-[#08080a] p-5">
            <div className="flex items-center gap-2 text-[#10b981]">
              <ShieldCheck className="h-4 w-4" />
              <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#a1a1aa]">
                Security Considerations
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#d4d4d8]">
              {project.securityConsiderations.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="mt-2 h-1 w-1 shrink-0 bg-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <DetailSection
            title="Monitoring & Observability"
            items={project.monitoringObservability}
          />
        </div>

        {project.costConsiderations && project.costConsiderations.length > 0 && (
          <DetailSection title="Cost Considerations" items={project.costConsiderations} />
        )}

        <DetailSection title="Challenges & Lessons Learned" items={project.challengesAndLessons} />
      </div>
    </article>
  );
}
