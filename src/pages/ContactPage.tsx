import { useState } from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';
import { SITE_PROFILE } from '@/data/profile';
import { submitContactMessage } from '@/lib/api';
import { PageMeta } from '@/components/common/PageMeta';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        honeypot,
      });
      setFeedback({ kind: 'ok', text: res.message });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: unknown) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to send message right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta
        title="Contact — Job F C"
        description="Get in touch regarding robotics, AI, cloud infrastructure, DevOps, or software engineering collaborations."
      />

      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">Contact</p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-white">
        Start a conversation
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a1a1aa]">
        Connect on LinkedIn or send a message directly via the form below (routed to{' '}
        <code className="text-[#e4e4e7]">POST /api/contact</code>).
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-1">
          <div className="border border-[#1a1a1f] bg-[#08080a] p-5">
            <div className="flex items-center gap-2 text-[#a1a1aa]">
              <Linkedin className="h-4 w-4 text-[#3b82f6]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">LinkedIn</span>
            </div>
            <a
              href={SITE_PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-2 block text-sm text-white hover:text-[#93c5fd]"
            >
              linkedin.com/in/jobfc
            </a>
          </div>

          <div className="border border-[#1a1a1f] bg-[#08080a] p-5">
            <div className="flex items-center gap-2 text-[#a1a1aa]">
              <Mail className="h-4 w-4 text-[#93c5fd]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">Direct Message</span>
            </div>
            {SITE_PROFILE.email ? (
              <a
                href={`mailto:${SITE_PROFILE.email}`}
                className="mt-2 block text-sm text-white hover:text-[#93c5fd]"
              >
                {SITE_PROFILE.email}
              </a>
            ) : (
              <p className="mt-2 text-xs text-[#71717a]">Use the contact form or LinkedIn.</p>
            )}
          </div>

          <div className="border border-[#1a1a1f] bg-[#08080a] p-5">
            <div className="flex items-center gap-2 text-[#a1a1aa]">
              <Github className="h-4 w-4 text-[#e4e4e7]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em]">GitHub</span>
            </div>
            {SITE_PROFILE.githubUrl ? (
              <a
                href={SITE_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-2 block text-sm text-white hover:text-[#93c5fd]"
              >
                {SITE_PROFILE.githubUrl}
              </a>
            ) : (
              <p className="mt-2 text-xs text-[#71717a]">Repository link not yet linked.</p>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-[#1a1a1f] bg-[#08080a] p-6 lg:col-span-2"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717a]">
                Name *
              </label>
              <input
                id="c-name"
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full border border-[#24242b] bg-[#050505] px-3 py-2 text-xs text-white focus:border-[#3b82f6] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-email" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717a]">
                Email *
              </label>
              <input
                id="c-email"
                type="email"
                required
                maxLength={120}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full border border-[#24242b] bg-[#050505] px-3 py-2 text-xs text-white focus:border-[#3b82f6] focus:outline-none"
              />
            </div>
          </div>

          <input
            type="text"
            name="website_url"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <div>
            <label htmlFor="c-subject" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717a]">
              Subject *
            </label>
            <input
              id="c-subject"
              type="text"
              required
              maxLength={140}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1.5 w-full border border-[#24242b] bg-[#050505] px-3 py-2 text-xs text-white focus:border-[#3b82f6] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="c-msg" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717a]">
              Message *
            </label>
            <textarea
              id="c-msg"
              rows={5}
              required
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full border border-[#24242b] bg-[#050505] px-3 py-2 text-xs text-white focus:border-[#3b82f6] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#f5f5f7] px-5 py-2 text-xs font-medium text-[#050505] transition hover:bg-white disabled:opacity-50"
            >
              {submitting ? 'Sending…' : 'Send Message'}
            </button>
            {feedback && (
              <p className={`text-xs ${feedback.kind === 'ok' ? 'text-emerald-400' : 'text-red-400'}`}>
                {feedback.text}
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
