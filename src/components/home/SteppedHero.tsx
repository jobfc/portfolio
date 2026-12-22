import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { SITE_PROFILE } from '@/data/profile';
import type { DomainCategory } from '@/types/portfolio';

interface SkylineBlock {
  id: string;
  heightPct: number;
  widthFlex: number;
  domain?: DomainCategory;
  caption?: string;
  accent?: string;
}

const SKYLINE_BLOCKS: SkylineBlock[] = [
  { id: 'bg-l1', heightPct: 26, widthFlex: 0.7 },
  {
    id: 'robotics',
    heightPct: 48,
    widthFlex: 1.15,
    domain: 'Robotics',
    caption: 'Kinematics & Control',
    accent: '#93c5fd',
  },
  {
    id: 'ai',
    heightPct: 68,
    widthFlex: 1.2,
    domain: 'AI',
    caption: 'RAG & Intelligent Systems',
    accent: '#8b5cf6',
  },
  {
    id: 'cloud',
    heightPct: 86,
    widthFlex: 1.35,
    domain: 'Cloud',
    caption: 'Cloud Run & Serverless',
    accent: '#3b82f6',
  },
  {
    id: 'software',
    heightPct: 72,
    widthFlex: 1.2,
    domain: 'Software',
    caption: 'Full-Stack Architecture',
    accent: '#e4e4e7',
  },
  {
    id: 'infrastructure',
    heightPct: 58,
    widthFlex: 1.25,
    domain: 'Infrastructure',
    caption: 'Kubernetes & Terraform',
    accent: '#60a5fa',
  },
  {
    id: 'iot',
    heightPct: 40,
    widthFlex: 1.1,
    domain: 'IoT',
    caption: 'Edge Nodes & Tunnels',
    accent: '#10b981',
  },
  { id: 'bg-r1', heightPct: 22, widthFlex: 0.7 },
];

export function SteppedHero() {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [hoveredDomain, setHoveredDomain] = useState<SkylineBlock | null>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const skylineY = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : 72]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, prefersReduced ? 1 : 0.15]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointer({ x: nx, y: ny });
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setPointer({ x: 0, y: 0 });
        setHoveredDomain(null);
      }}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#050505] pt-24"
    >
      {/* Subtle radial top illumination — strictly restrained */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(59, 130, 246, 0.08), rgba(255,255,255,0.025) 45%, transparent 75%)',
        }}
      />
      <div aria-hidden="true" className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-40" />

      {/* Centered Hero Copy */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 pb-10 pt-8 text-center sm:px-8"
      >
        <div className="inline-flex items-center gap-2 border border-[#1f1f26] bg-[#0a0a0d]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#a1a1aa]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
          <span>{SITE_PROFILE.name} · Engineering Portfolio &amp; Lab</span>
        </div>

        <h1 className="mt-7 font-display text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl md:text-6xl lg:text-[64px]">
          {SITE_PROFILE.headline}
        </h1>

        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-[#9ca3af] sm:text-base">
          {SITE_PROFILE.subheading}
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 bg-[#f5f5f7] px-5 py-2.5 text-xs font-medium tracking-wide text-[#050505] transition hover:bg-white"
          >
            Explore My Work
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/lab"
            className="inline-flex items-center gap-2 border border-[#27272f] bg-[#0a0a0c]/90 px-5 py-2.5 text-xs font-medium tracking-wide text-[#e4e4e7] transition hover:border-[#3b82f6]/60 hover:text-white"
          >
            <FlaskConical className="h-3.5 w-3.5 text-[#93c5fd]" />
            Enter Engineering Lab
          </Link>
        </div>

        {/* Active domain readout on skyline hover */}
        <div className="mt-7 h-5 font-mono text-[11px] tracking-wide text-[#71717a]">
          {hoveredDomain?.domain ? (
            <span className="text-[#e4e4e7]">
              Domain:{' '}
              <span style={{ color: hoveredDomain.accent ?? '#93c5fd' }}>
                {hoveredDomain.domain}
              </span>{' '}
              — {hoveredDomain.caption} · Click to filter
            </span>
          ) : (
            <span>Hover or select a structural step below to explore an engineering domain</span>
          )}
        </div>
      </motion.div>

      {/* Stepped Geometric Skyline */}
      <motion.div
        style={{ y: skylineY }}
        className="relative z-10 mx-auto w-full max-w-[1440px] px-2 sm:px-6"
      >
        <div
          className="relative flex h-[210px] items-end gap-[3px] sm:h-[260px] sm:gap-1.5 md:h-[290px]"
          role="group"
          aria-label="Engineering domain skyline navigation"
        >
          {/* Traveling light pulse across the skyline top plane */}
          {!prefersReduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 top-0 overflow-hidden"
            >
              <div
                className="h-full w-1/3"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.06), transparent)',
                  animation: 'skylinePulse 9s ease-in-out infinite',
                }}
              />
            </div>
          )}

          {SKYLINE_BLOCKS.map((block, index) => {
            const isInteractive = Boolean(block.domain);
            const isHovered = hoveredDomain?.id === block.id;
            const depthOffset = (index - 3.5) * pointer.x * (prefersReduced ? 0 : 4);
            const verticalLift = isHovered && !prefersReduced ? -6 : 0;

            return (
              <motion.button
                key={block.id}
                type="button"
                disabled={!isInteractive}
                onMouseEnter={() => isInteractive && setHoveredDomain(block)}
                onFocus={() => isInteractive && setHoveredDomain(block)}
                onBlur={() => setHoveredDomain(null)}
                onClick={() => {
                  if (block.domain) {
                    navigate(`/projects?domain=${encodeURIComponent(block.domain)}`);
                  }
                }}
                animate={{
                  y: verticalLift,
                  x: depthOffset,
                }}
                transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                style={{
                  height: `${block.heightPct}%`,
                  flexGrow: block.widthFlex,
                }}
                className={`group relative flex flex-col justify-between overflow-hidden border border-b-0 text-left transition-colors focus:outline-none ${
                  isInteractive
                    ? 'cursor-pointer border-[#202028] bg-gradient-to-b from-[#0f1015] via-[#09090c] to-[#050505] hover:border-[#3b82f6]/50'
                    : 'pointer-events-none hidden border-[#141418] bg-gradient-to-b from-[#09090b] to-[#050505] sm:flex'
                }`}
                aria-label={
                  block.domain
                    ? `Explore ${block.domain} projects: ${block.caption}`
                    : undefined
                }
              >
                {/* Illuminated top edge */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[1px] transition-opacity duration-300"
                  style={{
                    background: isInteractive
                      ? `linear-gradient(90deg, transparent, ${isHovered ? block.accent : 'rgba(255,255,255,0.32)'}, transparent)`
                      : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)',
                  }}
                />

                {/* Subtle internal architectural step line */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-6 h-px bg-white/[0.03]"
                />

                {isInteractive && (
                  <div className="relative z-10 p-2 sm:p-3.5">
                    <span
                      className="block font-mono text-[8px] uppercase tracking-[0.16em] text-[#71717a] transition group-hover:text-white sm:text-[10px]"
                    >
                      {block.domain}
                    </span>
                    <span className="mt-1 hidden text-[10px] leading-snug text-[#52525b] transition group-hover:text-[#a1a1aa] md:block">
                      {block.caption}
                    </span>
                  </div>
                )}

                {/* Subtle vertical sheen on hover */}
                {isHovered && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, ${block.accent}12 0%, transparent 55%)`,
                    }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Clean baseline horizon */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#27272f] to-transparent" />
      </motion.div>
    </section>
  );
}
