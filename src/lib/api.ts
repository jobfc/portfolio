import type { GuestbookEntry, PortfolioStats } from '@/types/portfolio';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      // Ignore JSON parse errors on non-JSON responses
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export async function fetchStats(): Promise<PortfolioStats> {
  return requestJson<PortfolioStats>('/api/stats');
}

export async function trackPortfolioVisit(): Promise<void> {
  try {
    await requestJson('/api/stats/visit', { method: 'POST' });
  } catch {
    // Non-critical telemetry ping; ignore when backend is offline
  }
}

export async function fetchGuestbook(): Promise<{ entries: GuestbookEntry[]; moderationEnabled: boolean }> {
  return requestJson<{ entries: GuestbookEntry[]; moderationEnabled: boolean }>('/api/guestbook');
}

export async function submitGuestbookEntry(payload: {
  name: string;
  message: string;
  link?: string;
  honeypot?: string;
}): Promise<{ ok: boolean; status: string; message: string }> {
  return requestJson('/api/guestbook', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}): Promise<{ ok: boolean; message: string }> {
  return requestJson('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function adminLogin(token: string): Promise<{ ok: boolean; sessionToken: string; expiresAt: number }> {
  return requestJson('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export async function adminLogout(sessionToken: string): Promise<void> {
  await requestJson('/api/admin/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${sessionToken}` },
  });
}

export async function adminFetchPendingGuestbook(sessionToken: string): Promise<{ entries: GuestbookEntry[] }> {
  return requestJson('/api/admin/guestbook', {
    headers: { Authorization: `Bearer ${sessionToken}` },
  });
}

export async function adminModerateGuestbook(
  sessionToken: string,
  id: string,
  action: 'approve' | 'delete',
): Promise<{ ok: boolean }> {
  return requestJson(`/api/admin/guestbook/${encodeURIComponent(id)}`, {
    method: action === 'delete' ? 'DELETE' : 'PATCH',
    headers: { Authorization: `Bearer ${sessionToken}` },
    body: action === 'approve' ? JSON.stringify({ approved: true }) : undefined,
  });
}
