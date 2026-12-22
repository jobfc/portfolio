import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { ALL_FILTER_DOMAINS, PROJECTS } from '@/data/projects';
import { ProjectCard } from '@/components/common/ProjectCard';
import { PageMeta } from '@/components/common/PageMeta';

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDomain = searchParams.get('domain') ?? 'All';
  const [domain, setDomain] = useState<string>(
    ALL_FILTER_DOMAINS.includes(initialDomain as (typeof ALL_FILTER_DOMAINS)[number])
      ? initialDomain
      : 'All',
  );
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      const domainMatch =
        domain === 'All' ||
        p.domain === domain ||
        p.domains.includes(domain as (typeof p.domains)[number]);
      if (!domainMatch) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [domain, query]);

  const handleDomainSelect = (next: string) => {
    setDomain(next);
    if (next === 'All') {
      searchParams.delete('domain');
    } else {
      searchParams.set('domain', next);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta
        title="Projects — Job F C"
        description="Filterable registry of robotics, AI, cloud, DevOps, software, and IoT engineering projects and blueprints."
      />

      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
        Project Registry
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-white">
        Engineering projects &amp; blueprints
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a1a1aa]">
        Data-driven index of systems architectures, prototypes, and technical blueprints. Unlinked
        repositories and deployment URLs are explicitly withheld until verified.
      </p>

      <div className="mt-8 flex flex-col gap-4 border-y border-[#1a1a1f] py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {ALL_FILTER_DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDomainSelect(d)}
              className={`border px-3 py-1.5 font-mono text-[11px] transition ${
                domain === d
                  ? 'border-[#3b82f6] bg-[#3b82f6]/10 text-white'
                  : 'border-[#1f1f26] bg-[#0a0a0c] text-[#8a8a93] hover:border-[#32323c] hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717a]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stack or title…"
            className="w-full border border-[#24242b] bg-[#0a0a0c] py-2 pl-9 pr-3 text-xs text-white placeholder-[#52525b] focus:border-[#3b82f6] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 border border-[#1a1a1f] bg-[#08080a] p-12 text-center">
          <p className="text-sm text-[#a1a1aa]">No projects matched your current filter.</p>
          <button
            type="button"
            onClick={() => {
              handleDomainSelect('All');
              setQuery('');
            }}
            className="mt-4 border border-[#24242b] px-4 py-1.5 text-xs text-white hover:border-[#3b82f6]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
