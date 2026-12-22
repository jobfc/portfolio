import { createPortfolioApp } from './app.js';
import { createStore } from './store.js';
import type { AppConfig } from './types.js';

const config: AppConfig = {
  port: Number(process.env.PORT ?? 8787),
  nodeEnv: (process.env.NODE_ENV ?? 'development').trim(),
  dataDir: process.env.DATA_DIR ?? './data',
  distDir: process.env.DIST_DIR ?? './dist',
  databaseUrl: (process.env.DATABASE_URL ?? '').trim(),
  allowEphemeralJsonInProd: (process.env.ALLOW_EPHEMERAL_JSON_STORE ?? 'false').toLowerCase() === 'true',
  githubUsername: (process.env.GITHUB_USERNAME ?? '').trim(),
  githubToken: (process.env.GITHUB_TOKEN ?? '').trim(),
  adminToken: (process.env.ADMIN_TOKEN ?? '').trim(),
  guestbookModeration: (process.env.GUESTBOOK_MODERATION ?? 'true').toLowerCase() !== 'false',
  allowedOrigins: (process.env.ALLOWED_ORIGIN ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  deploymentHealthUrls: (process.env.DEPLOYMENT_HEALTH_URLS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  registeredProjectsCount: 12,
  cloudDevOpsBlueprintsCount: 10,
  labEntriesCount: 6,
  sessionTtlMs: 60 * 60 * 1000,
  rateLimitMaxGuestbook: 5,
  rateLimitMaxContact: 4,
  rateLimitMaxAdminLogin: 6,
  rateLimitWindowMs: 15 * 60 * 1000,
  githubCacheTtlMs: 5 * 60 * 1000,
};

async function main() {
  const store = createStore({
    databaseUrl: config.databaseUrl,
    dataDir: config.dataDir,
    nodeEnv: config.nodeEnv,
    allowEphemeralJsonInProd: config.allowEphemeralJsonInProd,
  });

  await store.init();

  if (config.adminToken && config.adminToken.length < 16) {
    console.warn('[security] ADMIN_TOKEN is shorter than 16 characters; use a strong random secret in production.');
  }

  const server = createPortfolioApp(config, store);

  server.listen(config.port, () => {
    console.log(`Portfolio API listening on http://localhost:${config.port} (storage=${store.mode})`);
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}; shutting down gracefully...`);
    server.close(async () => {
      await store.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 8000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((err) => {
  console.error('[startup] failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
