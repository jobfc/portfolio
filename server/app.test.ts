import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createPortfolioApp } from './app.js';
import { createStore, JsonFileStore } from './store.js';
import type { AppConfig } from './types.js';

function makeConfig(tmpDir: string, distDir: string, overrides?: Partial<AppConfig>): AppConfig {
  return {
    port: 0,
    nodeEnv: 'test',
    dataDir: tmpDir,
    distDir,
    databaseUrl: '',
    allowEphemeralJsonInProd: false,
    githubUsername: '',
    githubToken: '',
    adminToken: 'test-admin-secret-token-123456',
    guestbookModeration: true,
    allowedOrigins: ['https://allowed.example'],
    deploymentHealthUrls: [],
    registeredProjectsCount: 12,
    cloudDevOpsBlueprintsCount: 10,
    labEntriesCount: 6,
    sessionTtlMs: 60_000,
    rateLimitMaxGuestbook: 3,
    rateLimitMaxContact: 2,
    rateLimitMaxAdminLogin: 3,
    rateLimitWindowMs: 60_000,
    githubCacheTtlMs: 60_000,
    ...overrides,
  };
}

describe('Portfolio API hardening & integration', () => {
  let tmpDir: string;
  let distDir: string;
  let server: ReturnType<typeof createPortfolioApp>;
  let baseUrl: string;
  let store: JsonFileStore;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-api-test-'));
    distDir = path.join(tmpDir, 'dist');
    await fs.mkdir(distDir, { recursive: true });
    await fs.writeFile(path.join(distDir, 'index.html'), '<!doctype html><html><body>SPA</body></html>');

    store = new JsonFileStore(path.join(tmpDir, 'data'));
    await store.init();
    server = createPortfolioApp(makeConfig(tmpDir, distDir), store);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const port = (server.address() as AddressInfo).port;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterEach(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await store.close();
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('returns healthy status and security headers on /api/health', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    const body = (await res.json()) as { ok: boolean; storageMode: string };
    expect(body.ok).toBe(true);
    expect(body.storageMode).toBe('json');
  });

  it('enforces strict CORS origin allowlist', async () => {
    const okRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://allowed.example' },
    });
    expect(okRes.headers.get('access-control-allow-origin')).toBe('https://allowed.example');

    const badRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://evil.example' },
    });
    expect(badRes.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('tracks visitors separately from read-only /api/stats', async () => {
    const before = (await (await fetch(`${baseUrl}/api/stats`)).json()) as {
      visitors: { count: number };
      github: { available: boolean };
    };
    expect(before.visitors.count).toBe(0);
    expect(before.github.available).toBe(false);

    const visit = await fetch(`${baseUrl}/api/stats/visit`, { method: 'POST' });
    expect(visit.status).toBe(200);

    const after = (await (await fetch(`${baseUrl}/api/stats`)).json()) as {
      visitors: { count: number };
    };
    expect(after.visitors.count).toBe(1);
  });

  it('rejects malformed JSON and invalid guestbook payloads with 400', async () => {
    const badJson = await fetch(`${baseUrl}/api/guestbook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not-json',
    });
    expect(badJson.status).toBe(400);

    const badUrl = await fetch(`${baseUrl}/api/guestbook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Alice', message: 'Hello', link: 'javascript:alert(1)' }),
    });
    expect(badUrl.status).toBe(400);
  });

  it('persists guestbook moderation workflow, admin login, and session revocation', async () => {
    // Submit entry -> should stay hidden until approved
    const submit = await fetch(`${baseUrl}/api/guestbook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Grace', message: 'Clean engineering!', link: 'https://example.com' }),
    });
    expect(submit.status).toBe(201);

    const publicBefore = (await (await fetch(`${baseUrl}/api/guestbook`)).json()) as {
      entries: Array<{ id: string }>;
    };
    expect(publicBefore.entries).toHaveLength(0);

    // Unauthenticated admin access rejected
    const unauth = await fetch(`${baseUrl}/api/admin/guestbook`);
    expect(unauth.status).toBe(401);

    // Wrong password rejected
    const badLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'wrong-token' }),
    });
    expect(badLogin.status).toBe(401);

    // Valid login issues session token
    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'test-admin-secret-token-123456' }),
    });
    expect(loginRes.status).toBe(200);
    const { sessionToken } = (await loginRes.json()) as { sessionToken: string };

    // Admin sees pending entry and approves it
    const queue = (await (
      await fetch(`${baseUrl}/api/admin/guestbook`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      })
    ).json()) as { entries: Array<{ id: string; approved: boolean }> };
    expect(queue.entries).toHaveLength(1);
    expect(queue.entries[0].approved).toBe(false);

    const approveRes = await fetch(`${baseUrl}/api/admin/guestbook/${queue.entries[0].id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
    expect(approveRes.status).toBe(200);

    // Public list now includes the approved entry
    const publicAfter = (await (await fetch(`${baseUrl}/api/guestbook`)).json()) as {
      entries: Array<{ name: string }>;
    };
    expect(publicAfter.entries).toHaveLength(1);
    expect(publicAfter.entries[0].name).toBe('Grace');

    // Logout revokes the session token immediately
    const logoutRes = await fetch(`${baseUrl}/api/admin/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
    expect(logoutRes.status).toBe(200);

    const afterLogout = await fetch(`${baseUrl}/api/admin/guestbook`, {
      headers: { Authorization: `Bearer ${sessionToken}` },
    });
    expect(afterLogout.status).toBe(401);
  });

  it('validates contact form strictly and rate limits repeated requests', async () => {
    const invalidEmail = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bob',
        email: 'not-an-email',
        subject: 'Hi',
        message: 'Testing',
      }),
    });
    expect(invalidEmail.status).toBe(400);

    const ok1 = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bob',
        email: 'bob@example.com',
        subject: 'Collab',
        message: 'First message',
      }),
    });
    expect(ok1.status).toBe(201);

    const limited = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bob',
        email: 'bob@example.com',
        subject: 'Collab',
        message: 'Should hit rate limit',
      }),
    });
    expect(limited.status).toBe(429);
  });

  it('blocks path traversal and missing static assets cleanly', async () => {
    const traversal = await fetch(`${baseUrl}/..%2F..%2Fetc%2Fpasswd`);
    expect([403, 404]).toContain(traversal.status);

    const missingAsset = await fetch(`${baseUrl}/assets/does-not-exist.js`);
    expect(missingAsset.status).toBe(404);

    const spaRoute = await fetch(`${baseUrl}/cloud`);
    expect(spaRoute.status).toBe(200);
    expect(spaRoute.headers.get('content-security-policy')).toContain("default-src 'self'");
  });

  it('refuses silent ephemeral JSON storage when NODE_ENV=production without explicit opt-in', () => {
    expect(() =>
      createStore({
        databaseUrl: '',
        dataDir: tmpDir,
        nodeEnv: 'production',
        allowEphemeralJsonInProd: false,
      }),
    ).toThrow(/DATABASE_URL is required in production/);
  });
});
