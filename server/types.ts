export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  link?: string;
  createdAt: string;
  approved: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface PortfolioStore {
  readonly mode: 'postgres' | 'json';
  init(): Promise<void>;
  close(): Promise<void>;
  healthCheck(): Promise<boolean>;

  // Guestbook
  listGuestbook(includePending: boolean): Promise<GuestbookEntry[]>;
  createGuestbookEntry(entry: GuestbookEntry): Promise<void>;
  approveGuestbookEntry(id: string): Promise<boolean>;
  deleteGuestbookEntry(id: string): Promise<boolean>;

  // Contact
  createContactMessage(msg: ContactMessage): Promise<void>;
  listContactMessages(): Promise<ContactMessage[]>;

  // Visitor metrics
  getVisitorCount(): Promise<number>;
  incrementVisitorCount(): Promise<number>;

  // Admin sessions (hashed tokens for cross-replica & revocation safety)
  createAdminSession(tokenHash: string, expiresAtMs: number): Promise<void>;
  validateAdminSession(tokenHash: string, nowMs: number): Promise<boolean>;
  revokeAdminSession(tokenHash: string): Promise<void>;
}

export interface AppConfig {
  port: number;
  nodeEnv: string;
  dataDir: string;
  distDir: string;
  databaseUrl: string;
  allowEphemeralJsonInProd: boolean;
  githubUsername: string;
  githubToken: string;
  adminToken: string;
  guestbookModeration: boolean;
  allowedOrigins: string[];
  deploymentHealthUrls: string[];
  registeredProjectsCount: number;
  cloudDevOpsBlueprintsCount: number;
  labEntriesCount: number;
  sessionTtlMs: number;
  rateLimitMaxGuestbook: number;
  rateLimitMaxContact: number;
  rateLimitMaxAdminLogin: number;
  rateLimitWindowMs: number;
  githubCacheTtlMs: number;
}
