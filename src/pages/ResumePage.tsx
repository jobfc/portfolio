import { Printer } from 'lucide-react';
import { SITE_PROFILE } from '@/data/profile';
import { PROJECTS } from '@/data/projects';
import { PageMeta } from '@/components/common/PageMeta';

export function ResumePage() {
  return (
    <div className="mx-auto max-w-4xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta
        title="Resume — Job F C"
        description={`Curriculum vitae for ${SITE_PROFILE.name}: Robotics, AI, IoT, Software Engineering, and Cloud Infrastructure.`}
      />

      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
            Curriculum Vitae
          </p>
          <p className="mt-1 text-xs text-[#8a8a93]">
            Clean web resume and printable PDF layout.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 bg-[#f5f5f7] px-4 py-2 text-xs font-medium text-[#050505] transition hover:bg-white"
        >
          <Printer className="h-3.5 w-3.5" />
          Print / Save PDF
        </button>
      </div>

      <div className="print-container border border-[#1a1a1f] bg-[#08080a] p-8 sm:p-10">
        <header className="border-b border-[#24242b] pb-6">
          <h1 className="font-display text-3xl font-medium text-white">{SITE_PROFILE.name}</h1>
          <p className="mt-1.5 text-sm text-[#a1a1aa]">{SITE_PROFILE.roles.join(' · ')}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#71717a]">
            <span>{SITE_PROFILE.location}</span>
            <span>·</span>
            <a
              href={SITE_PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="text-[#93c5fd] hover:underline"
            >
              linkedin.com/in/jobfc
            </a>
            {SITE_PROFILE.email && (
              <>
                <span>·</span>
                <a href={`mailto:${SITE_PROFILE.email}`} className="hover:text-white">
                  {SITE_PROFILE.email}
                </a>
              </>
            )}
            {SITE_PROFILE.githubUrl && (
              <>
                <span>·</span>
                <a
                  href={SITE_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-white"
                >
                  {SITE_PROFILE.githubUrl}
                </a>
              </>
            )}
          </div>
        </header>

        <section className="mt-7">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
            Summary
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#d4d4d8]">
            {SITE_PROFILE.alternativePositioning} {SITE_PROFILE.supportingDescription}
          </p>
        </section>

        <section className="mt-7">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
            Experience &amp; Leadership
          </h2>
          {SITE_PROFILE.experience.map((exp, i) => (
            <div key={i} className="mt-3 text-xs">
              <div className="flex flex-wrap justify-between gap-1">
                <span className="font-medium text-white">
                  {exp.role} — {exp.organization}
                </span>
                <span className="font-mono text-[10px] text-[#71717a]">{exp.period}</span>
              </div>
              <ul className="mt-1.5 space-y-1 text-[#a1a1aa]">
                {exp.highlights.map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="mt-7">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
            Education
          </h2>
          {SITE_PROFILE.education.map((ed, i) => (
            <div key={i} className="mt-3 text-xs">
              <div className="flex flex-wrap justify-between gap-1">
                <span className="font-medium text-white">
                  {ed.program} — {ed.institution}
                </span>
                <span className="font-mono text-[10px] text-[#71717a]">{ed.period}</span>
              </div>
              <p className="mt-0.5 text-[#a1a1aa]">
                {ed.location} · {ed.details}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-7">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
            Technical Skills
          </h2>
          <div className="mt-3 space-y-2 text-xs text-[#d4d4d8]">
            {Object.entries(SITE_PROFILE.skills).map(([group, list]) => (
              <p key={group}>
                <span className="font-medium text-white">{group}:</span> {list.join(', ')}
              </p>
            ))}
          </div>
        </section>

        <section className="mt-7">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
            Portfolio Systems, Simulations &amp; Blueprints
          </h2>
          <ul className="mt-3 space-y-3 text-xs">
            {PROJECTS.filter((p) => p.featured).map((p) => (
              <li key={p.slug}>
                <div className="flex flex-wrap justify-between gap-1">
                  <span className="font-medium text-white">{p.title}</span>
                  <span className="font-mono text-[10px] text-[#71717a]">{p.status}</span>
                </div>
                <p className="mt-0.5 text-[#a1a1aa]">{p.tagline}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-7">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
            Achievements &amp; Outreach
          </h2>
          <ul className="mt-3 space-y-2 text-xs">
            {SITE_PROFILE.achievements.map((item) => (
              <li key={item.title} className="flex flex-wrap justify-between gap-1">
                <span className="font-medium text-white">{item.title}</span>
                <span className="font-mono text-[10px] text-[#71717a]">{item.context}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-7">
          <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
            Research Interests
          </h2>
          {SITE_PROFILE.research.map((res, i) => (
            <div key={i} className="mt-3 text-xs">
              <p className="font-medium text-white">{res.title}</p>
              <p className="mt-0.5 text-[#a1a1aa]">{res.summary}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
