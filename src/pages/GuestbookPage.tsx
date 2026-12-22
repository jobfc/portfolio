import { useEffect, useState } from 'react';
import { ExternalLink, MessageSquare, ShieldCheck } from 'lucide-react';
import { fetchGuestbook, submitGuestbookEntry } from '@/lib/api';
import type { GuestbookEntry } from '@/types/portfolio';
import { PageMeta } from '@/components/common/PageMeta';

export function GuestbookPage() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [moderationEnabled, setModerationEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    fetchGuestbook()
      .then((res) => {
        setEntries(res.entries);
        setModerationEnabled(res.moderationEnabled);
      })
      .catch((err: unknown) => {
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Guestbook backend is currently unreachable. Start the API server to view or post entries.',
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!name.trim() || !message.trim()) {
      setFeedback({ kind: 'err', text: 'Please provide both your name and a message.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitGuestbookEntry({
        name: name.trim(),
        message: message.trim(),
        link: link.trim() || undefined,
        honeypot,
      });
      setFeedback({ kind: 'ok', text: res.message });
      setName('');
      setMessage('');
      setLink('');
      if (res.status === 'published') {
        const refreshed = await fetchGuestbook();
        setEntries(refreshed.entries);
      }
    } catch (err: unknown) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit message.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta
        title="Guestbook — Job F C"
        description="Leave a moderated note in the engineering portfolio guestbook."
      />

      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
        Public Logbook
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-white">
        Guestbook
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#a1a1aa]">
        Backed by the portfolio API with rate limiting and spam protection. Browser storage is never
        used as a permanent public guestbook database.
      </p>

      {moderationEnabled && (
        <div className="mt-5 flex items-center gap-2 border border-[#1a1a1f] bg-[#08080a] px-4 py-2.5 text-xs text-[#a1a1aa]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>Moderation is enabled. New messages appear publicly after admin approval.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4 border border-[#1a1a1f] bg-[#08080a] p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="gb-name" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717a]">
              Name *
            </label>
            <input
              id="gb-name"
              type="text"
              maxLength={60}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full border border-[#24242b] bg-[#050505] px-3 py-2 text-xs text-white focus:border-[#3b82f6] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="gb-link" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717a]">
              GitHub or Website (Optional)
            </label>
            <input
              id="gb-link"
              type="url"
              maxLength={200}
              placeholder="https://"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="mt-1.5 w-full border border-[#24242b] bg-[#050505] px-3 py-2 text-xs text-white placeholder-[#52525b] focus:border-[#3b82f6] focus:outline-none"
            />
          </div>
        </div>

        {/* Honeypot anti-spam field */}
        <input
          type="text"
          name="company"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />

        <div>
          <label htmlFor="gb-msg" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717a]">
            Message *
          </label>
          <textarea
            id="gb-msg"
            rows={4}
            maxLength={500}
            required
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
            {submitting ? 'Submitting…' : 'Sign Guestbook'}
          </button>
          {feedback && (
            <p className={`text-xs ${feedback.kind === 'ok' ? 'text-emerald-400' : 'text-red-400'}`}>
              {feedback.text}
            </p>
          )}
        </div>
      </form>

      <div className="mt-10 space-y-3">
        <h2 className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
          <MessageSquare className="h-3.5 w-3.5" />
          Approved Entries
        </h2>

        {loading ? (
          <p className="py-6 text-xs text-[#71717a]">Loading entries…</p>
        ) : loadError ? (
          <div className="border border-amber-500/25 bg-amber-500/5 p-4 text-xs text-amber-200/90">
            {loadError}
          </div>
        ) : entries.length === 0 ? (
          <div className="border border-[#1a1a1f] bg-[#08080a] p-6 text-xs text-[#71717a]">
            No approved guestbook entries yet.
          </div>
        ) : (
          entries.map((entry) => (
            <article key={entry.id} className="border border-[#1a1a1f] bg-[#08080a] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-white">{entry.name}</span>
                  {entry.link && (
                    <a
                      href={entry.link}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-[#93c5fd] hover:underline"
                    >
                      link <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>
                <time className="font-mono text-[10px] text-[#52525b]">
                  {new Date(entry.createdAt).toLocaleDateString()}
                </time>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#d4d4d8]">
                {entry.message}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
