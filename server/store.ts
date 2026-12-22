import fs from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';
import type { ContactMessage, GuestbookEntry, PortfolioStore } from './types.js';

interface JsonStoreData {
  guestbook: GuestbookEntry[];
  messages: ContactMessage[];
  visitors: number;
  sessions: Record<string, number>;
}

export class JsonFileStore implements PortfolioStore {
  readonly mode = 'json' as const;
  private readonly storeFile: string;
  private writeChain: Promise<void> = Promise.resolve();

  constructor(private readonly dataDir: string) {
    this.storeFile = path.join(dataDir, 'portfolio-store.json');
  }

  async init(): Promise<void> {
    await fs.mkdir(this.dataDir, { recursive: true });
    try {
      await fs.access(this.storeFile);
    } catch {
      const initial: JsonStoreData = { guestbook: [], messages: [], visitors: 0, sessions: {} };
      await this.atomicWrite(initial);
    }
  }

  async close(): Promise<void> {
    await this.writeChain;
  }

  async healthCheck(): Promise<boolean> {
    try {
      await fs.access(this.dataDir);
      return true;
    } catch {
      return false;
    }
  }

  private async read(): Promise<JsonStoreData> {
    try {
      const raw = await fs.readFile(this.storeFile, 'utf8');
      const parsed = JSON.parse(raw) as Partial<JsonStoreData>;
      return {
        guestbook: Array.isArray(parsed.guestbook) ? parsed.guestbook : [],
        messages: Array.isArray(parsed.messages) ? parsed.messages : [],
        visitors: typeof parsed.visitors === 'number' ? parsed.visitors : 0,
        sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
      };
    } catch {
      return { guestbook: [], messages: [], visitors: 0, sessions: {} };
    }
  }

  private async atomicWrite(data: JsonStoreData): Promise<void> {
    const tmpFile = `${this.storeFile}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(tmpFile, this.storeFile);
  }

  private serialize<T>(fn: (data: JsonStoreData) => Promise<T> | T): Promise<T> {
    const next = this.writeChain.then(async () => {
      const data = await this.read();
      const result = await fn(data);
      return result;
    });
    this.writeChain = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  async listGuestbook(includePending: boolean): Promise<GuestbookEntry[]> {
    const data = await this.read();
    return includePending ? data.guestbook : data.guestbook.filter((e) => e.approved);
  }

  async createGuestbookEntry(entry: GuestbookEntry): Promise<void> {
    await this.serialize(async (data) => {
      data.guestbook.unshift(entry);
      await this.atomicWrite(data);
    });
  }

  async approveGuestbookEntry(id: string): Promise<boolean> {
    return this.serialize(async (data) => {
      const found = data.guestbook.find((e) => e.id === id);
      if (!found) return false;
      found.approved = true;
      await this.atomicWrite(data);
      return true;
    });
  }

  async deleteGuestbookEntry(id: string): Promise<boolean> {
    return this.serialize(async (data) => {
      const idx = data.guestbook.findIndex((e) => e.id === id);
      if (idx === -1) return false;
      data.guestbook.splice(idx, 1);
      await this.atomicWrite(data);
      return true;
    });
  }

  async createContactMessage(msg: ContactMessage): Promise<void> {
    await this.serialize(async (data) => {
      data.messages.unshift(msg);
      await this.atomicWrite(data);
    });
  }

  async listContactMessages(): Promise<ContactMessage[]> {
    const data = await this.read();
    return data.messages;
  }

  async getVisitorCount(): Promise<number> {
    const data = await this.read();
    return data.visitors;
  }

  async incrementVisitorCount(): Promise<number> {
    return this.serialize(async (data) => {
      data.visitors += 1;
      await this.atomicWrite(data);
      return data.visitors;
    });
  }

  async createAdminSession(tokenHash: string, expiresAtMs: number): Promise<void> {
    await this.serialize(async (data) => {
      const now = Date.now();
      for (const [k, exp] of Object.entries(data.sessions)) {
        if (exp <= now) delete data.sessions[k];
      }
      data.sessions[tokenHash] = expiresAtMs;
      await this.atomicWrite(data);
    });
  }

  async validateAdminSession(tokenHash: string, nowMs: number): Promise<boolean> {
    const data = await this.read();
    const exp = data.sessions[tokenHash];
    if (!exp || exp <= nowMs) return false;
    return true;
  }

  async revokeAdminSession(tokenHash: string): Promise<void> {
    await this.serialize(async (data) => {
      if (tokenHash in data.sessions) {
        delete data.sessions[tokenHash];
        await this.atomicWrite(data);
      }
    });
  }
}

export class PostgresStore implements PortfolioStore {
  readonly mode = 'postgres' as const;
  private readonly pool: Pool;

  constructor(databaseUrl: string) {
    this.pool = new Pool({
      connectionString: databaseUrl,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }

  async init(): Promise<void> {
    // Idempotent production schema migration
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS guestbook_entries (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        message TEXT NOT NULL,
        link TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        approved BOOLEAN NOT NULL DEFAULT FALSE
      );

      CREATE INDEX IF NOT EXISTS idx_guestbook_approved_created
        ON guestbook_entries (approved, created_at DESC);

      CREATE TABLE IF NOT EXISTS contact_messages (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS portfolio_metrics (
        metric_key TEXT PRIMARY KEY,
        metric_value BIGINT NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      INSERT INTO portfolio_metrics (metric_key, metric_value)
      VALUES ('visitors', 0)
      ON CONFLICT (metric_key) DO NOTHING;

      CREATE TABLE IF NOT EXISTS admin_sessions (
        token_hash TEXT PRIMARY KEY,
        expires_at BIGINT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires
        ON admin_sessions (expires_at);
    `);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.pool.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }

  async listGuestbook(includePending: boolean): Promise<GuestbookEntry[]> {
    const res = includePending
      ? await this.pool.query(
          `SELECT id, name, message, link, created_at, approved
           FROM guestbook_entries
           ORDER BY created_at DESC
           LIMIT 200`,
        )
      : await this.pool.query(
          `SELECT id, name, message, link, created_at, approved
           FROM guestbook_entries
           WHERE approved = TRUE
           ORDER BY created_at DESC
           LIMIT 200`,
        );

    return res.rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      message: String(r.message),
      link: r.link ? String(r.link) : undefined,
      createdAt: new Date(r.created_at as string | Date).toISOString(),
      approved: Boolean(r.approved),
    }));
  }

  async createGuestbookEntry(entry: GuestbookEntry): Promise<void> {
    await this.pool.query(
      `INSERT INTO guestbook_entries (id, name, message, link, created_at, approved)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [entry.id, entry.name, entry.message, entry.link ?? null, entry.createdAt, entry.approved],
    );
  }

  async approveGuestbookEntry(id: string): Promise<boolean> {
    const res = await this.pool.query(
      `UPDATE guestbook_entries SET approved = TRUE WHERE id = $1`,
      [id],
    );
    return (res.rowCount ?? 0) > 0;
  }

  async deleteGuestbookEntry(id: string): Promise<boolean> {
    const res = await this.pool.query(`DELETE FROM guestbook_entries WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  }

  async createContactMessage(msg: ContactMessage): Promise<void> {
    await this.pool.query(
      `INSERT INTO contact_messages (id, name, email, subject, message, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [msg.id, msg.name, msg.email, msg.subject, msg.message, msg.createdAt],
    );
  }

  async listContactMessages(): Promise<ContactMessage[]> {
    const res = await this.pool.query(
      `SELECT id, name, email, subject, message, created_at
       FROM contact_messages
       ORDER BY created_at DESC
       LIMIT 200`,
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      email: String(r.email),
      subject: String(r.subject),
      message: String(r.message),
      createdAt: new Date(r.created_at as string | Date).toISOString(),
    }));
  }

  async getVisitorCount(): Promise<number> {
    const res = await this.pool.query(
      `SELECT metric_value FROM portfolio_metrics WHERE metric_key = 'visitors'`,
    );
    return res.rows[0] ? Number(res.rows[0].metric_value) : 0;
  }

  async incrementVisitorCount(): Promise<number> {
    const res = await this.pool.query(
      `UPDATE portfolio_metrics
       SET metric_value = metric_value + 1, updated_at = NOW()
       WHERE metric_key = 'visitors'
       RETURNING metric_value`,
    );
    return res.rows[0] ? Number(res.rows[0].metric_value) : 1;
  }

  async createAdminSession(tokenHash: string, expiresAtMs: number): Promise<void> {
    await this.pool.query(`DELETE FROM admin_sessions WHERE expires_at <= $1`, [Date.now()]);
    await this.pool.query(
      `INSERT INTO admin_sessions (token_hash, expires_at) VALUES ($1, $2)`,
      [tokenHash, expiresAtMs],
    );
  }

  async validateAdminSession(tokenHash: string, nowMs: number): Promise<boolean> {
    const res = await this.pool.query(
      `SELECT expires_at FROM admin_sessions WHERE token_hash = $1`,
      [tokenHash],
    );
    if (!res.rows[0]) return false;
    const expiresAt = Number(res.rows[0].expires_at);
    if (expiresAt <= nowMs) {
      await this.pool.query(`DELETE FROM admin_sessions WHERE token_hash = $1`, [tokenHash]);
      return false;
    }
    return true;
  }

  async revokeAdminSession(tokenHash: string): Promise<void> {
    await this.pool.query(`DELETE FROM admin_sessions WHERE token_hash = $1`, [tokenHash]);
  }
}

export function createStore(options: {
  databaseUrl: string;
  dataDir: string;
  nodeEnv: string;
  allowEphemeralJsonInProd: boolean;
}): PortfolioStore {
  if (options.databaseUrl) {
    return new PostgresStore(options.databaseUrl);
  }
  if (options.nodeEnv === 'production' && !options.allowEphemeralJsonInProd) {
    throw new Error(
      'DATABASE_URL is required in production. For single-container volume deployments (e.g. Raspberry Pi), set ALLOW_EPHEMERAL_JSON_STORE=true explicitly.',
    );
  }
  return new JsonFileStore(options.dataDir);
}
