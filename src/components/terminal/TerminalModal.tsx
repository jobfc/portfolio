import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { SITE_PROFILE } from '@/data/profile';
import { PROJECTS } from '@/data/projects';

interface TerminalModalProps {
  open: boolean;
  onClose: () => void;
}

interface LogLine {
  id: number;
  kind: 'input' | 'output';
  text: string;
}

const HELP_TEXT = [
  'Available commands:',
  '  help       — show command list',
  '  about      — summary & navigate to /about',
  '  projects   — list registered projects & go to /projects',
  '  skills     — list engineering domains & capabilities',
  '  cloud      — open Cloud & DevOps showcase (/cloud)',
  '  robotics   — open Robotics projects & playground',
  '  ai         — open AI & RAG projects',
  '  lab        — open Engineering Lab (/lab)',
  '  homelab    — open Homelab overview (/homelab)',
  '  playground — open Interactive Playground (/playground)',
  '  resume     — open Resume (/resume)',
  '  guestbook  — open Guestbook (/guestbook)',
  '  contact    — open Contact (/contact)',
  '  clear      — clear terminal output',
  '  exit       — close terminal',
].join('\n');

export function TerminalModal({ open, onClose }: TerminalModalProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const idRef = useRef(1);
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<LogLine[]>([
    {
      id: 0,
      kind: 'output',
      text: `${SITE_PROFILE.name} CLI v1.0\nType "help" to list available commands.`,
    },
  ]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const append = (kind: LogLine['kind'], text: string) => {
    setLines((prev) => [...prev, { id: idRef.current++, kind, text }]);
  };

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    append('input', `$ ${raw}`);
    if (!cmd) return;

    switch (cmd) {
      case 'help':
        append('output', HELP_TEXT);
        break;
      case 'clear':
        setLines([]);
        break;
      case 'exit':
      case 'quit':
        onClose();
        break;
      case 'about':
        append('output', `${SITE_PROFILE.name}\n${SITE_PROFILE.alternativePositioning}\nNavigating to /about…`);
        navigate('/about');
        onClose();
        break;
      case 'projects':
        append(
          'output',
          `Registered projects (${PROJECTS.length}):\n` +
            PROJECTS.slice(0, 6).map((p) => `  - ${p.title} [${p.domain}]`).join('\n') +
            '\nNavigating to /projects…',
        );
        navigate('/projects');
        onClose();
        break;
      case 'skills':
        append(
          'output',
          Object.entries(SITE_PROFILE.skills)
            .map(([k, v]) => `${k}: ${v.join(', ')}`)
            .join('\n'),
        );
        break;
      case 'cloud':
        append('output', 'Navigating to /cloud…');
        navigate('/cloud');
        onClose();
        break;
      case 'robotics':
        append('output', 'Navigating to /projects?domain=Robotics…');
        navigate('/projects?domain=Robotics');
        onClose();
        break;
      case 'ai':
        append('output', 'Navigating to /projects?domain=AI…');
        navigate('/projects?domain=AI');
        onClose();
        break;
      case 'lab':
        append('output', 'Navigating to /lab…');
        navigate('/lab');
        onClose();
        break;
      case 'homelab':
        append('output', 'Navigating to /homelab…');
        navigate('/homelab');
        onClose();
        break;
      case 'playground':
        append('output', 'Navigating to /playground…');
        navigate('/playground');
        onClose();
        break;
      case 'resume':
        append('output', 'Navigating to /resume…');
        navigate('/resume');
        onClose();
        break;
      case 'guestbook':
        append('output', 'Navigating to /guestbook…');
        navigate('/guestbook');
        onClose();
        break;
      case 'contact':
        append('output', 'Navigating to /contact…');
        navigate('/contact');
        onClose();
        break;
      default:
        append('output', `Unknown command: "${cmd}". Type "help" for available commands.`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive portfolio terminal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[460px] w-full max-w-2xl flex-col border border-[#2a2a33] bg-[#070709] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1a1a1f] px-4 py-2.5">
          <span className="font-mono text-[11px] text-[#a1a1aa]">
            job-fc@portfolio:~$ interactive-shell
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-[#71717a] transition hover:text-white"
            aria-label="Close terminal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed">
          {lines.map((line) => (
            <pre
              key={line.id}
              className={`mb-2.5 whitespace-pre-wrap break-words ${
                line.kind === 'input' ? 'text-[#93c5fd]' : 'text-[#d4d4d8]'
              }`}
            >
              {line.text}
            </pre>
          ))}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(input);
            setInput('');
          }}
          className="flex items-center gap-2 border-t border-[#1a1a1f] bg-[#0a0a0d] px-4 py-3 font-mono text-xs"
        >
          <span className="text-[#3b82f6]">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type help, cloud, robotics, lab…"
            className="w-full bg-transparent text-white placeholder-[#52525b] focus:outline-none"
            autoComplete="off"
            spellCheck={false}
          />
        </form>
      </div>
    </div>
  );
}
