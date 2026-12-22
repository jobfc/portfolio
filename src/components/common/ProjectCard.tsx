import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import type { ProjectRecord } from '@/types/portfolio';
import { ArchitectureDiagramView } from './ArchitectureDiagramView';

interface ProjectCardProps {
  project: ProjectRecord;
}

const STATUS_STYLE: Record<ProjectRecord['status'], string> = {
  Completed: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5',
  Ongoing: 'border-blue-500/30 text-blue-400 bg-blue-500/5',
  Experiment: 'border-violet-500/30 text-violet-400 bg-violet-500/5',
  Simulation: 'border-amber-500/30 text-amber-300 bg-amber-500/5',
  Planned: 'border-[#32323c] text-[#a1a1aa] bg-white/[0.02]',
};

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="group flex flex-col border border-[#1a1a1f] bg-[#0a0a0c] transition duration-300 hover:border-[#32323c]">
      <div className="border-b border-[#1a1a1f] bg-[#070709] p-3 transition group-hover:bg-[#09090c]">
        <ArchitectureDiagramView diagram={project.architecture} compact />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717a]">
            {project.domain}
          </span>
          <span className={`border px-2 py-0.5 font-mono text-[10px] ${STATUS_STYLE[project.status]}`}>
            {project.status}
          </span>
        </div>

        <h3 className="mt-3 font-display text-lg font-medium tracking-tight text-white">
          <Link to={`/projects/${project.slug}`} className="transition hover:text-[#93c5fd]">
            {project.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[#a1a1aa]">{project.tagline}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="border border-[#1a1a1f] bg-[#0f0f12] px-2 py-0.5 font-mono text-[10px] text-[#a1a1aa]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-[#1a1a1f] pt-4 text-xs mt-6">
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 font-medium text-white transition hover:text-[#93c5fd]"
          >
            Architecture Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <div className="flex items-center gap-3 text-[#71717a]">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-white"
                aria-label={`${project.title} GitHub repository`}
              >
                <Github className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span className="font-mono text-[10px] text-[#52525b]" title="Repository URL not yet linked">
                repo pending
              </span>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-white"
                aria-label={`${project.title} live demo`}
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
