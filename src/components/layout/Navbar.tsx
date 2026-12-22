import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Terminal, X } from 'lucide-react';
import { SITE_PROFILE } from '@/data/profile';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'Engineering Lab', to: '/lab' },
  { label: 'Cloud & DevOps', to: '/cloud' },
  { label: 'About', to: '/about' },
  { label: 'Resume', to: '/resume' },
  { label: 'Contact', to: '/contact' },
];

interface NavbarProps {
  onOpenTerminal: () => void;
}

export function Navbar({ onOpenTerminal }: NavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-[#050505]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="group flex items-center gap-2.5 text-sm font-medium tracking-tight text-white"
          aria-label="Job F C Home"
        >
          <span className="flex h-7 w-7 items-center justify-center border border-[#24242b] bg-[#0a0a0c] font-mono text-[11px] font-medium tracking-wider text-white transition group-hover:border-[#3b82f6]/60">
            {SITE_PROFILE.monogram}
          </span>
          <span className="hidden font-display text-[13px] tracking-wide text-[#e4e4e7] sm:inline">
            {SITE_PROFILE.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-[12px] tracking-wide transition ${
                  isActive ? 'text-white' : 'text-[#8a8a93] hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenTerminal}
            className="inline-flex h-8 items-center gap-1.5 border border-[#24242b] bg-[#0a0a0c] px-2.5 font-mono text-[11px] text-[#a1a1aa] transition hover:border-[#3b82f6]/50 hover:text-white"
            aria-label="Open interactive terminal"
            title="Open Terminal (`)"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">cli</span>
          </button>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center border border-[#24242b] bg-[#0a0a0c] text-[#d4d4d8] transition hover:border-[#32323c] lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="border-t border-white/[0.06] bg-[#08080a] px-5 py-4 lg:hidden"
          aria-label="Mobile"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `border-l-2 px-3 py-2 text-sm transition ${
                    isActive
                      ? 'border-[#3b82f6] bg-white/[0.03] text-white'
                      : 'border-transparent text-[#a1a1aa] hover:bg-white/[0.02] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#1a1a1f] px-3 pt-3 text-xs text-[#71717a]">
              <Link to="/playground" onClick={() => setOpen(false)} className="hover:text-white">
                Playground
              </Link>
              <Link to="/homelab" onClick={() => setOpen(false)} className="hover:text-white">
                Homelab
              </Link>
              <Link to="/guestbook" onClick={() => setOpen(false)} className="hover:text-white">
                Guestbook
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
