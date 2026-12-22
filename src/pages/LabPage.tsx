import { useState } from 'react';
import { LAB_ENTRIES } from '@/data/lab';
import { PageMeta } from '@/components/common/PageMeta';

const LAB_CATEGORIES = [
  'All',
  'Robotics',
  'AI and Machine Learning',
  'IoT',
  'Cloud Infrastructure',
  'Software Engineering',
  'Research',
] as const;

export function LabPage() {
  const [category, setCategory] = useState<(typeof LAB_CATEGORIES)[number]>('All');

  const entries = LAB_ENTRIES.filter(
    (entry) => category === 'All' || entry.category === category,
  );

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta
        title="Engineering Lab — Job F C"
        description="Laboratory archive and engineering notebook documenting experiments across robotics, AI, IoT, cloud infrastructure, and research."
      />

      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
        Engineering Journal &amp; Archive
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-white">
        Engineering Lab
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a1a1aa]">
        Working notes, architectural experiments, challenges, and technical outcomes across robotics,
        AI, IoT, and infrastructure.
      </p>

      <div className="mt-8 flex flex-wrap gap-1.5 border-y border-[#1a1a1f] py-5">
        {LAB_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`border px-3 py-1.5 font-mono text-[11px] transition ${
              category === cat
                ? 'border-[#3b82f6] bg-[#3b82f6]/10 text-white'
                : 'border-[#1f1f26] bg-[#0a0a0c] text-[#8a8a93] hover:border-[#32323c] hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-5">
        {entries.map((entry) => (
          <article key={entry.id} className="border border-[#1a1a1f] bg-[#08080a] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#93c5fd]">
                  {entry.category}
                </span>
                <span className="text-[#32323c]">·</span>
                <span className="font-mono text-[10px] text-[#71717a]">{entry.date}</span>
              </div>
              <span className="border border-[#24242b] bg-[#0f0f12] px-2.5 py-0.5 font-mono text-[10px] text-[#a1a1aa]">
                {entry.status}
              </span>
            </div>

            <h2 className="mt-3 font-display text-xl font-medium text-white">{entry.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#a1a1aa]">{entry.summary}</p>

            <div className="mt-5 grid gap-5 border-t border-[#1a1a1f] pt-5 md:grid-cols-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717a]">
                  Technical Notes
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#d4d4d8]">
                  {entry.technicalNotes.map((n) => (
                    <li key={n}>• {n}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717a]">
                  Challenges
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#d4d4d8]">
                  {entry.challenges.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717a]">
                  Outcomes
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#d4d4d8]">
                  {entry.outcomes.map((o) => (
                    <li key={o}>• {o}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {entry.technologies.map((tech) => (
                <span
                  key={tech}
                  className="border border-[#1a1a1f] bg-[#0f0f12] px-2 py-0.5 font-mono text-[10px] text-[#a1a1aa]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
