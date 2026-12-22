import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import type { AppConfig, GuestbookEntry, PortfolioStore } from './types.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_BODY_BYTES = 64 * 1024;
const MAX_RATE_BUCKETS = 10_000;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const HTML_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: https:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
}

function timingSafeMatch(input: string, expected: string): boolean {
  // Hash both sides to fixed 32-byte digests so timing never leaks secret length
  const a = crypto.createHash('sha256').update(input, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

function getClientIp(req: http.IncomingMessage): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return req.socket.remoteAddress ?? 'unknown';
}

function resolveAllowedOrigin(req: http.IncomingMessage, allowedOrigins: string[]): string | null {
  const origin = req.headers.origin;
  if (!origin) return null;
  if (allowedOrigins.includes('*')) return origin;
  if (allowedOrigins.includes(origin)) return origin;
  return null;
}

function baseSecurityHeaders(
  req: http.IncomingMessage,
  allowedOrigins: string[],
  isProduction: boolean,
): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    Vary: 'Origin',
  };

  const allowedOrigin = resolveAllowedOrigin(req, allowedOrigins);
  if (allowedOrigin) {
    headers['Access-Control-Allow-Origin'] = allowedOrigin;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, PATCH, DELETE, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
  }

  if (isProduction || req.headers['x-forwarded-proto'] === 'https') {
    headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  }

  return headers;
}

function extractBearerToken(req: http.IncomingMessage): string | null {
  const header = req.headers.authorization ?? '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

async function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      throw new HttpError(413, 'Request payload too large.');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new HttpError(400, 'Request body must be a JSON object.');
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, 'Invalid JSON payload.');
  }
}

export function createPortfolioApp(config: AppConfig, store: PortfolioStore): http.Server {
  const isProd = config.nodeEnv === 'production';
  const distDirResolved = path.resolve(config.distDir);

  // Bounded sliding-window rate limiter
  const rateBuckets = new Map<string, number[]>();
  const isRateLimited = (ip: string, scope: string, maxRequests: number): boolean => {
    const now = Date.now();
    if (rateBuckets.size > MAX_RATE_BUCKETS) {
      for (const [k, list] of rateBuckets.entries()) {
        const fresh = list.filter((t) => now - t < config.rateLimitWindowMs);
        if (fresh.length === 0) rateBuckets.delete(k);
        else rateBuckets.set(k, fresh);
      }
    }
    const key = `${scope}:${ip}`;
    const timestamps = (rateBuckets.get(key) ?? []).filter((t) => now - t < config.rateLimitWindowMs);
    if (timestamps.length >= maxRequests) {
      rateBuckets.set(key, timestamps);
      return true;
    }
    timestamps.push(now);
    rateBuckets.set(key, timestamps);
    return false;
  };

  // Cached GitHub REST summary to respect API rate limits
  let githubCache: {
    expiresAt: number;
    value: {
      username: string;
      available: boolean;
      publicRepos: number | null;
      followers: number | null;
      totalStars: number | null;
      languages: Array<{ name: string; count: number }>;
      recentActivityCount: number | null;
      error?: string;
    };
  } | null = null;

  const fetchGithubSummary = async () => {
    if (!config.githubUsername) {
      return {
        username: '',
        available: false,
        publicRepos: null,
        followers: null,
        totalStars: null,
        languages: [] as Array<{ name: string; count: number }>,
        recentActivityCount: null,
      };
    }

    if (githubCache && Date.now() < githubCache.expiresAt) {
      return githubCache.value;
    }

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'job-fc-portfolio-api',
    };
    if (config.githubToken) {
      headers.Authorization = `Bearer ${config.githubToken}`;
    }

    try {
      const userRes = await fetch(
        `https://api.github.com/users/${encodeURIComponent(config.githubUsername)}`,
        { headers, signal: AbortSignal.timeout(5000) },
      );
      if (!userRes.ok) {
        const result = {
          username: config.githubUsername,
          available: false,
          publicRepos: null,
          followers: null,
          totalStars: null,
          languages: [],
          recentActivityCount: null,
          error: `GitHub API returned HTTP ${userRes.status}`,
        };
        githubCache = { expiresAt: Date.now() + 60_000, value: result };
        return result;
      }

      const user = (await userRes.json()) as { public_repos?: number; followers?: number };
      const reposRes = await fetch(
        `https://api.github.com/users/${encodeURIComponent(config.githubUsername)}/repos?per_page=100&sort=updated`,
        { headers, signal: AbortSignal.timeout(5000) },
      );

      let totalStars = 0;
      const langCounts = new Map<string, number>();
      if (reposRes.ok) {
        const repos = (await reposRes.json()) as Array<{
          stargazers_count?: number;
          language?: string | null;
        }>;
        for (const repo of repos) {
          totalStars += repo.stargazers_count ?? 0;
          if (repo.language) {
            langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
          }
        }
      }

      const languages = Array.from(langCounts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);

      const value = {
        username: config.githubUsername,
        available: true,
        publicRepos: user.public_repos ?? null,
        followers: user.followers ?? null,
        totalStars,
        languages,
        recentActivityCount: null,
      };
      githubCache = { expiresAt: Date.now() + config.githubCacheTtlMs, value };
      return value;
    } catch {
      return {
        username: config.githubUsername,
        available: false,
        publicRepos: null,
        followers: null,
        totalStars: null,
        languages: [],
        recentActivityCount: null,
        error: 'Unable to reach GitHub API.',
      };
    }
  };

  const probeDeployments = async () => {
    if (config.deploymentHealthUrls.length === 0) return [];
    return Promise.all(
      config.deploymentHealthUrls.map(async (targetUrl) => {
        const start = Date.now();
        try {
          const parsed = new URL(targetUrl);
          if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
            return { name: targetUrl, status: 'unconfigured' as const };
          }
          const res = await fetch(parsed.toString(), { signal: AbortSignal.timeout(4000) });
          return {
            name: parsed.hostname,
            url: parsed.toString(),
            status: res.ok ? ('healthy' as const) : ('degraded' as const),
            latencyMs: Date.now() - start,
          };
        } catch {
          return {
            name: targetUrl,
            url: targetUrl,
            status: 'offline' as const,
            latencyMs: Date.now() - start,
          };
        }
      }),
    );
  };

  const sendJson = (
    req: http.IncomingMessage,
    res: http.ServerResponse,
    status: number,
    payload: unknown,
  ): void => {
    const headers = baseSecurityHeaders(req, config.allowedOrigins, isProd);
    res.writeHead(status, {
      ...headers,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(payload));
  };

  const requireAdmin = async (req: http.IncomingMessage): Promise<string> => {
    const token = extractBearerToken(req);
    if (!token) throw new HttpError(401, 'Unauthorized.');
    const tokenHash = hashToken(token);
    const valid = await store.validateAdminSession(tokenHash, Date.now());
    if (!valid) throw new HttpError(401, 'Session invalid or expired.');
    return tokenHash;
  };

  const serveStatic = (req: http.IncomingMessage, reqPath: string, res: http.ServerResponse): void => {
    const secHeaders = baseSecurityHeaders(req, config.allowedOrigins, isProd);
    if (!fs.existsSync(distDirResolved)) {
      sendJson(req, res, 404, { error: 'Frontend build not found.' });
      return;
    }

    const decoded = decodeURIComponent(reqPath);
    const relative = decoded === '/' ? 'index.html' : decoded.replace(/^[/\\]+/, '');
    let candidate = path.resolve(distDirResolved, relative);

    // Strictly enforce directory boundary
    if (candidate !== distDirResolved && !candidate.startsWith(distDirResolved + path.sep)) {
      sendJson(req, res, 403, { error: 'Forbidden.' });
      return;
    }

    const isMissingOrDir = !fs.existsSync(candidate) || fs.statSync(candidate).isDirectory();
    if (isMissingOrDir) {
      // Return 404 for missing static asset paths instead of serving index.html
      if (path.extname(relative) && !relative.endsWith('.html')) {
        sendJson(req, res, 404, { error: 'Asset not found.' });
        return;
      }
      candidate = path.join(distDirResolved, 'index.html');
    }

    const ext = path.extname(candidate).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
    const isHtml = ext === '.html';
    const isHashedAsset = candidate.includes(`${path.sep}assets${path.sep}`);

    res.writeHead(200, {
      ...secHeaders,
      'Content-Type': contentType,
      'Cache-Control': isHtml
        ? 'no-cache'
        : isHashedAsset
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=3600',
      ...(isHtml ? { 'Content-Security-Policy': HTML_CSP } : {}),
    });
    fs.createReadStream(candidate).pipe(res);
  };

  return http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://localhost:${config.port}`);
    const method = req.method ?? 'GET';
    const ip = getClientIp(req);

    if (method === 'OPTIONS') {
      res.writeHead(204, baseSecurityHeaders(req, config.allowedOrigins, isProd));
      res.end();
      return;
    }

    try {
      if (url.pathname === '/api/health' && method === 'GET') {
        const storageOk = await store.healthCheck();
        sendJson(req, res, storageOk ? 200 : 503, {
          ok: storageOk,
          service: 'job-fc-portfolio-api',
          storageMode: store.mode,
          uptimeSeconds: Math.floor(process.uptime()),
          timestamp: new Date().toISOString(),
        });
        return;
      }

      if (url.pathname === '/api/stats' && method === 'GET') {
        const [github, deployments, visitors] = await Promise.all([
          fetchGithubSummary(),
          probeDeployments(),
          store.getVisitorCount(),
        ]);

        sendJson(req, res, 200, {
          configured: Boolean(config.githubUsername || config.deploymentHealthUrls.length > 0),
          storageMode: store.mode,
          github,
          portfolio: {
            registeredProjects: config.registeredProjectsCount,
            cloudDevOpsBlueprints: config.cloudDevOpsBlueprintsCount,
            labEntries: config.labEntriesCount,
            verifiedLiveDeployments: deployments.filter((d) => d.status === 'healthy').length,
          },
          uptime: {
            available: true,
            processUptimeSeconds: Math.floor(process.uptime()),
            lastChecked: new Date().toISOString(),
            note: 'Node.js API process uptime.',
          },
          visitors: {
            available: true,
            count: visitors,
            note: `Persisted via ${store.mode} store.`,
          },
          deployments,
        });
        return;
      }

      if (url.pathname === '/api/stats/visit' && method === 'POST') {
        if (isRateLimited(ip, 'visit', 30)) {
          sendJson(req, res, 429, { error: 'Rate limit exceeded.' });
          return;
        }
        const count = await store.incrementVisitorCount();
        sendJson(req, res, 200, { ok: true, count });
        return;
      }

      if (url.pathname === '/api/guestbook' && method === 'GET') {
        const entries = await store.listGuestbook(!config.guestbookModeration);
        sendJson(req, res, 200, { entries, moderationEnabled: config.guestbookModeration });
        return;
      }

      if (url.pathname === '/api/guestbook' && method === 'POST') {
        if (isRateLimited(ip, 'guestbook', config.rateLimitMaxGuestbook)) {
          throw new HttpError(429, 'Too many submissions. Please try again later.');
        }
        const body = await readJsonBody(req);
        if (typeof body.honeypot === 'string' && body.honeypot.trim().length > 0) {
          sendJson(req, res, 200, { ok: true, status: 'pending', message: 'Thank you for your note.' });
          return;
        }

        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const message = typeof body.message === 'string' ? body.message.trim() : '';
        const rawLink = typeof body.link === 'string' ? body.link.trim() : '';

        if (!name || name.length > 60) {
          throw new HttpError(400, 'Name is required (1–60 characters).');
        }
        if (!message || message.length > 500) {
          throw new HttpError(400, 'Message is required (1–500 characters).');
        }

        let safeLink: string | undefined;
        if (rawLink) {
          if (rawLink.length > 200) {
            throw new HttpError(400, 'Optional link must be 200 characters or fewer.');
          }
          try {
            const parsed = new URL(rawLink);
            if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
              throw new HttpError(400, 'Optional link must use http:// or https://.');
            }
            safeLink = parsed.toString();
          } catch (err) {
            if (err instanceof HttpError) throw err;
            throw new HttpError(400, 'Optional link must be a valid URL.');
          }
        }

        const entry: GuestbookEntry = {
          id: crypto.randomUUID(),
          name,
          message,
          link: safeLink,
          createdAt: new Date().toISOString(),
          approved: !config.guestbookModeration,
        };
        await store.createGuestbookEntry(entry);

        sendJson(req, res, 201, {
          ok: true,
          status: entry.approved ? 'published' : 'pending',
          message: entry.approved
            ? 'Your entry is now live.'
            : 'Submitted for moderation. It will appear after approval.',
        });
        return;
      }

      if (url.pathname === '/api/contact' && method === 'POST') {
        if (isRateLimited(ip, 'contact', config.rateLimitMaxContact)) {
          throw new HttpError(429, 'Too many messages sent. Please wait before retrying.');
        }
        const body = await readJsonBody(req);
        if (typeof body.honeypot === 'string' && body.honeypot.trim().length > 0) {
          sendJson(req, res, 200, { ok: true, message: 'Message received.' });
          return;
        }

        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const email = typeof body.email === 'string' ? body.email.trim() : '';
        const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
        const message = typeof body.message === 'string' ? body.message.trim() : '';

        if (!name || name.length > 80) throw new HttpError(400, 'Name is required (max 80 characters).');
        if (!email || email.length > 120 || !EMAIL_REGEX.test(email)) {
          throw new HttpError(400, 'A valid email address is required.');
        }
        if (!subject || subject.length > 140) {
          throw new HttpError(400, 'Subject is required (max 140 characters).');
        }
        if (!message || message.length > 2000) {
          throw new HttpError(400, 'Message is required (max 2000 characters).');
        }

        await store.createContactMessage({
          id: crypto.randomUUID(),
          name,
          email,
          subject,
          message,
          createdAt: new Date().toISOString(),
        });

        sendJson(req, res, 201, { ok: true, message: 'Message saved. Thank you for reaching out.' });
        return;
      }

      if (url.pathname === '/api/admin/login' && method === 'POST') {
        if (isRateLimited(ip, 'admin-login', config.rateLimitMaxAdminLogin)) {
          throw new HttpError(429, 'Too many login attempts. Please try again later.');
        }
        if (!config.adminToken) {
          throw new HttpError(503, 'ADMIN_TOKEN is not configured on the server.');
        }
        const body = await readJsonBody(req);
        const token = typeof body.token === 'string' ? body.token : '';
        if (!token || !timingSafeMatch(token, config.adminToken)) {
          throw new HttpError(401, 'Invalid credentials.');
        }

        const sessionToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = Date.now() + config.sessionTtlMs;
        await store.createAdminSession(hashToken(sessionToken), expiresAt);

        sendJson(req, res, 200, { ok: true, sessionToken, expiresAt });
        return;
      }

      if (url.pathname === '/api/admin/logout' && method === 'POST') {
        const tokenHash = await requireAdmin(req);
        await store.revokeAdminSession(tokenHash);
        sendJson(req, res, 200, { ok: true });
        return;
      }

      if (url.pathname === '/api/admin/guestbook' && method === 'GET') {
        await requireAdmin(req);
        const entries = await store.listGuestbook(true);
        sendJson(req, res, 200, { entries });
        return;
      }

      if (url.pathname === '/api/admin/messages' && method === 'GET') {
        await requireAdmin(req);
        const messages = await store.listContactMessages();
        sendJson(req, res, 200, { messages });
        return;
      }

      if (url.pathname.startsWith('/api/admin/guestbook/')) {
        await requireAdmin(req);
        const id = decodeURIComponent(url.pathname.slice('/api/admin/guestbook/'.length));
        if (!id || id.length > 100) throw new HttpError(400, 'Invalid entry ID.');

        if (method === 'PATCH') {
          const ok = await store.approveGuestbookEntry(id);
          if (!ok) throw new HttpError(404, 'Entry not found.');
          sendJson(req, res, 200, { ok: true });
          return;
        }
        if (method === 'DELETE') {
          const ok = await store.deleteGuestbookEntry(id);
          if (!ok) throw new HttpError(404, 'Entry not found.');
          sendJson(req, res, 200, { ok: true });
          return;
        }
      }

      if (url.pathname.startsWith('/api/')) {
        throw new HttpError(404, 'API route not found.');
      }

      serveStatic(req, url.pathname, res);
    } catch (err) {
      if (err instanceof HttpError) {
        sendJson(req, res, err.status, { error: err.message });
        return;
      }
      // Never leak stack traces or request bodies in logs/responses
      console.error('[api] unhandled error:', err instanceof Error ? err.message : 'unknown');
      sendJson(req, res, 500, { error: 'Internal server error.' });
    }
  });
}
