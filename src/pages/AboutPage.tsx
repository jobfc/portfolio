import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, GraduationCap, Linkedin, MapPin } from 'lucide-react';
import { SITE_PROFILE } from '@/data/profile';
import { PageMeta } from '@/components/common/PageMeta';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta
        title="About — Job F C"
        description={`${SITE_PROFILE.name} — ${SITE_PROFILE.alternativePositioning}`}
      />

      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">About</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-medium tracking-tight text-white">
          {SITE_PROFILE.name}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#a1a1aa]">
          <span className="inline-flex items-center gap-1.5 border border-[#1a1a1f] bg-[#08080a] px-3 py-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#93c5fd]" />
            {SITE_PROFILE.location}
          </span>
          <a
            href={SITE_PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 border border-[#24242b] bg-[#0a0a0c] px-3 py-1.5 text-white transition hover:border-[#3b82f6]"
          >
            <Linkedin className="h-3.5 w-3.5 text-[#3b82f6]" />
            LinkedIn
            <ExternalLink className="h-3 w-3 text-[#71717a]" />
          </a>
        </div>
      </div>

      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#d4d4d8]">
        {SITE_PROFILE.alternativePositioning}
      </p>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#8a8a93]">
        {SITE_PROFILE.supportingDescription}
      </p>

      <div className="mt-10 border-t border-[#1a1a1f] pt-8">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
          Engineering Roles &amp; Focus
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {SITE_PROFILE.roles.map((role) => (
            <span
              key={role}
              className="border border-[#24242b] bg-[#0a0a0c] px-3 py-1.5 text-xs text-[#e4e4e7]"
            >
              {role}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-12 border-t border-[#1a1a1f] pt-8">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
          Experience &amp; Leadership
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {SITE_PROFILE.experience.map((exp) => (
            <div key={`${exp.organization}-${exp.role}`} className="border border-[#1a1a1f] bg-[#08080a] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-white">{exp.organization}</h3>
                <span className="border border-[#24242b] bg-[#0f0f12] px-2 py-0.5 font-mono text-[10px] text-[#93c5fd]">
                  {exp.period}
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#a1a1aa]">{exp.role}</p>
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#8a8a93]">
                {exp.highlights.map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 border-t border-[#1a1a1f] pt-8">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
          Education
        </h2>
        <div className="mt-5 space-y-4">
          {SITE_PROFILE.education.map((ed) => (
            <div key={ed.institution} className="border border-[#1a1a1f] bg-[#08080a] p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#93c5fd]" />
                  <div>
                    <h3 className="text-sm font-medium text-white">{ed.program}</h3>
                    <p className="mt-0.5 text-xs text-[#a1a1aa]">
                      {ed.institution} · {ed.location}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#71717a]">{ed.period}</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#8a8a93]">{ed.details}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 border-t border-[#1a1a1f] pt-8">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
          Technical Domains
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {Object.entries(SITE_PROFILE.skills).map(([group, skills]) => (
            <div key={group} className="border border-[#1a1a1f] bg-[#08080a] p-5">
              <h3 className="text-sm font-medium text-white">{group}</h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="border border-[#1a1a1f] bg-[#0f0f12] px-2 py-0.5 font-mono text-[10px] text-[#a1a1aa]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 border-t border-[#1a1a1f] pt-8">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
          Achievements &amp; Outreach
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {SITE_PROFILE.achievements.map((item) => (
            <div key={item.title} className="border border-[#1a1a1f] bg-[#08080a] p-5">
              <h3 className="text-sm font-medium text-white">{item.title}</h3>
              <p className="mt-1.5 font-mono text-[11px] text-[#8a8a93]">{item.context}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 border-t border-[#1a1a1f] pt-8">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
          Research Interests
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {SITE_PROFILE.research.map((res) => (
            <div key={res.title} className="border border-[#1a1a1f] bg-[#08080a] p-5">
              <h3 className="text-sm font-medium text-white">{res.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#8a8a93]">{res.summary}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link
          to="/resume"
          className="inline-flex items-center gap-2 bg-[#f5f5f7] px-5 py-2.5 text-xs font-medium text-[#050505] hover:bg-white"
        >
          View Resume <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 border border-[#24242b] bg-[#0a0a0c] px-5 py-2.5 text-xs font-medium text-white hover:border-[#3b82f6]"
        >
          Get in Touch
        </Link>
      </div>
    </div>
  );
}
