import { Link } from 'react-router-dom';
import { SITE_PROFILE } from '@/data/profile';

export function Footer() {
  return (
    <footer className="border-t border-[#1a1a1f] bg-[#050505] py-14 text-[#71717a]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 text-white">
              <span className="flex h-6 w-6 items-center justify-center border border-[#24242b] bg-[#0a0a0c] font-mono text-[10px]">
                {SITE_PROFILE.monogram}
              </span>
              <span className="font-display text-sm tracking-wide">{SITE_PROFILE.name}</span>
            </div>
            <p className="mt-4 max-w-md text-xs leading-relaxed text-[#71717a]">
              {SITE_PROFILE.supportingDescription}
            </p>
            <p className="mt-2 font-mono text-[11px] text-[#52525b]">
              {SITE_PROFILE.location}
            </p>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#52525b]">
              Explore
            </p>
            <ul className="mt-4 space-y-2 text-xs">
              <li>
                <Link to="/projects" className="transition hover:text-white">
                  Projects Registry
                </Link>
              </li>
              <li>
                <Link to="/lab" className="transition hover:text-white">
                  Engineering Lab
                </Link>
              </li>
              <li>
                <Link to="/cloud" className="transition hover:text-white">
                  Cloud &amp; DevOps
                </Link>
              </li>
              <li>
                <Link to="/playground" className="transition hover:text-white">
                  Interactive Playground
                </Link>
              </li>
              <li>
                <Link to="/homelab" className="transition hover:text-white">
                  Homelab
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#52525b]">
              Connect
            </p>
            <ul className="mt-4 space-y-2 text-xs">
              <li>
                <Link to="/about" className="transition hover:text-white">
                  About
                </Link>
              </li>
              <li>
                <Link to="/resume" className="transition hover:text-white">
                  Resume
                </Link>
              </li>
              <li>
                <Link to="/guestbook" className="transition hover:text-white">
                  Guestbook
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <a
                  href={SITE_PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition hover:text-white"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <Link to="/admin" className="transition hover:text-white">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[#1a1a1f] pt-6 text-[11px] text-[#52525b] sm:flex-row">
          <span>
            © {new Date().getFullYear()} {SITE_PROFILE.name}. Built with React, TypeScript, and
            disciplined restraint.
          </span>
          <span className="font-mono">
            No fabricated metrics · Blueprints labeled explicitly
          </span>
        </div>
      </div>
    </footer>
  );
}
