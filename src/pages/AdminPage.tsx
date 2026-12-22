import { useState } from 'react';
import { Check, Lock, LogOut, Trash2 } from 'lucide-react';
import {
  adminFetchPendingGuestbook,
  adminLogin,
  adminLogout,
  adminModerateGuestbook,
} from '@/lib/api';
import type { GuestbookEntry } from '@/types/portfolio';
import { PageMeta } from '@/components/common/PageMeta';

export function AdminPage() {
  const [passwordInput, setPasswordInput] = useState('');
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadQueue = async (token: string) => {
    const res = await adminFetchPendingGuestbook(token);
    setEntries(res.entries);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await adminLogin(passwordInput);
      setSessionToken(res.sessionToken);
      setPasswordInput('');
      await loadQueue(res.sessionToken);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, action: 'approve' | 'delete') => {
    if (!sessionToken) return;
    try {
      await adminModerateGuestbook(sessionToken, id, action);
      await loadQueue(sessionToken);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-5 pb-24 pt-28 sm:px-8">
      <PageMeta title="Admin Console — Job F C" />

      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
            Restricted Area
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium text-white">Admin Console</h1>
        </div>
        {sessionToken && (
          <button
            type="button"
            onClick={async () => {
              const current = sessionToken;
              setSessionToken(null);
              setEntries([]);
              try {
                await adminLogout(current);
              } catch {
                // Ignore network errors on logout; local state is already cleared
              }
            }}
            className="inline-flex items-center gap-1.5 border border-[#24242b] bg-[#0a0a0c] px-3 py-1.5 font-mono text-[11px] text-[#a1a1aa] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        )}
      </div>

      {!sessionToken ? (
        <form
          onSubmit={handleLogin}
          className="mt-8 max-w-md space-y-4 border border-[#1a1a1f] bg-[#08080a] p-6"
        >
          <div className="flex items-center gap-2 text-[#a1a1aa]">
            <Lock className="h-4 w-4 text-[#93c5fd]" />
            <span className="text-xs">Server-verified authentication required</span>
          </div>
          <p className="text-xs leading-relaxed text-[#71717a]">
            No credentials are hardcoded. Configure <code className="text-[#e4e4e7]">ADMIN_TOKEN</code>{' '}
            in the backend environment variables before signing in.
          </p>
          <div>
            <label htmlFor="admin-token" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717a]">
              Admin Token
            </label>
            <input
              id="admin-token"
              type="password"
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="mt-1.5 w-full border border-[#24242b] bg-[#050505] px-3 py-2 text-xs text-white focus:border-[#3b82f6] focus:outline-none"
            />
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="bg-[#f5f5f7] px-5 py-2 text-xs font-medium text-[#050505] hover:bg-white disabled:opacity-50"
          >
            {loading ? 'Verifying…' : 'Sign In'}
          </button>
        </form>
      ) : (
        <div className="mt-8 space-y-4">
          <div className="border border-[#1a1a1f] bg-[#08080a] p-5">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717a]">
              Guestbook Moderation Queue ({entries.length})
            </h2>
            {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

            {entries.length === 0 ? (
              <p className="mt-4 text-xs text-[#71717a]">No guestbook entries recorded yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-[#1a1a1f]">
                {entries.map((entry) => (
                  <div key={entry.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{entry.name}</span>
                        <span
                          className={`border px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                            entry.approved
                              ? 'border-emerald-500/30 text-emerald-400'
                              : 'border-amber-500/30 text-amber-300'
                          }`}
                        >
                          {entry.approved ? 'Approved' : 'Pending'}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#d4d4d8]">{entry.message}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      {!entry.approved && (
                        <button
                          type="button"
                          onClick={() => handleAction(entry.id, 'approve')}
                          className="inline-flex items-center gap-1 border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] text-emerald-300 hover:bg-emerald-500/20"
                        >
                          <Check className="h-3 w-3" /> Approve
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleAction(entry.id, 'delete')}
                        className="inline-flex items-center gap-1 border border-red-500/30 bg-red-500/10 px-2.5 py-1 font-mono text-[10px] text-red-300 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
