import fs from "fs/promises";
import path from "path";
import os from "os";
import crypto from "crypto";
import { AppDatabase, ThemeConfiguration, SiteSettings, HomepageConfig, AboutContentConfig, NewsArticle, TeamMember } from "./schema";
import { newsData, newsCategories } from "@/data/newsData";
import { committeeData } from "@/data/committeeData";
import { projectsData } from "@/data/projectsData";
import { fullCommitteeMembers } from "@/data/team";

const DB_DIR = path.join(process.cwd(), "src", "data", "db");
const DB_FILE = path.join(DB_DIR, "storage.json");
const DB_TMP_FILE = path.join(DB_DIR, "storage.json.tmp");
const VERCEL_TMP_DIR = path.join(os.tmpdir(), "sltc-isaca-db");
const VERCEL_TMP_DB_FILE = path.join(VERCEL_TMP_DIR, "storage.json");

const KV_DB_KEY = "sltc_isaca_db_v1";
const KV_REV_KEY = "sltc_isaca_db_rev_v1";

export type StorageMode = "upstash-kv" | "vercel-tmp" | "local-file";

function getKvConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function getStorageMode(): StorageMode {
  if (getKvConfig()) return "upstash-kv";
  if (process.env.VERCEL) return "vercel-tmp";
  return "local-file";
}

function assertPersistentStorageConfigured(): void {
  if (process.env.VERCEL && !getKvConfig()) {
    throw new Error(
      "Persistent content storage is not configured. Connect Upstash Redis or set KV_REST_API_URL and KV_REST_API_TOKEN before editing site content."
    );
  }
}

async function kvCommand<T = unknown>(command: unknown[]): Promise<T | null> {
  const kv = getKvConfig();
  if (!kv) return null;
  try {
    const res = await fetch(kv.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`[Database/KV] HTTP error: ${res.status}`);
    }
    const payload = (await res.json()) as { result?: T };
    return payload.result ?? null;
  } catch (err) {
    console.error("[Database/KV] Request failed:", err);
    throw err;
  }
}

// In-memory cache for fast read operations
let memoryDb: AppDatabase | null = null;
let writeQueue: Promise<void> = Promise.resolve();

const globalForDb = globalThis as unknown as {
  __isacaDbRevision?: number;
  __isacaDbListeners?: Set<(revision: number) => void>;
};

if (!globalForDb.__isacaDbRevision) {
  globalForDb.__isacaDbRevision = Date.now();
}
if (!globalForDb.__isacaDbListeners) {
  globalForDb.__isacaDbListeners = new Set();
}

export function getDbRevision(): number {
  return globalForDb.__isacaDbRevision || 1;
}

export async function getDbRevisionAsync(): Promise<number> {
  if (getKvConfig()) {
    const remote = await kvCommand<string>(["GET", KV_REV_KEY]);
    const parsed = remote ? Number(remote) : NaN;
    if (Number.isFinite(parsed) && parsed > 0) {
      if (parsed !== globalForDb.__isacaDbRevision) {
        globalForDb.__isacaDbRevision = parsed;
        if (memoryDb && (memoryDb.revision || 0) < parsed) {
          memoryDb = null;
        }
      }
      return parsed;
    }
  }
  return getDbRevision();
}

export function subscribeDbRevision(listener: (revision: number) => void): () => void {
  globalForDb.__isacaDbListeners!.add(listener);
  return () => {
    globalForDb.__isacaDbListeners!.delete(listener);
  };
}

function notifyDbUpdated(previousRevision?: number): number {
  const nextRevision = Math.max(Date.now(), (globalForDb.__isacaDbRevision || 0) + 1, (previousRevision || 0) + 1);
  globalForDb.__isacaDbRevision = nextRevision;
  globalForDb.__isacaDbListeners?.forEach((listener) => {
    try {
      listener(nextRevision);
    } catch {}
  });
  return nextRevision;
}

import { defaultTheme, defaultSiteSettings, defaultHomepageConfig, defaultAboutConfig } from "./defaults";
export { defaultTheme, defaultSiteSettings, defaultHomepageConfig, defaultAboutConfig } from "./defaults";

function hashPasswordHelper(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

// Initial database seeding
export function createInitialDatabase(): AppDatabase {
  const superAdmin = hashPasswordHelper("AdminPassword2026!");
  const chiefEditor = hashPasswordHelper("ChiefEditor2026!");
  const newsEditor = hashPasswordHelper("NewsEditor2026!");
  const contributor = hashPasswordHelper("Contributor2026!");

  const seededNews: NewsArticle[] = newsData.map((item, index) => ({
    id: item.id || `news-${index + 1}`,
    slug: item.id || `news-slug-${index + 1}`,
    title: item.title,
    category: item.category,
    publishedDate: item.publishedDate,
    publishedAt: item.publishedAt,
    excerpt: item.excerpt,
    content: item.content || [],
    sections: item.sections,
    keyHighlights: item.keyHighlights,
    technicalInformation: item.technicalInformation,
    affectedSystems: item.affectedSystems,
    securityRecommendations: item.securityRecommendations,
    image: item.image,
    imageAlt: item.imageAlt,
    publisher: item.publisher,
    author: item.author || "ISACA Editorial Board",
    sourceUrl: item.sourceUrl,
    sourceName: item.sourceName,
    featured: item.featured ?? false,
    trending: item.trending ?? false,
    status: "PUBLISHED",
    submittedBy: {
      userId: "usr-admin-1",
      userName: "SLTC ISACA Super Admin",
      userEmail: "admin@isaca.sltc.lk",
    },
    readingTimeMinutes: 5,
    seoTitle: item.title,
    seoDescription: item.excerpt,
    tags: [item.category, "Cybersecurity", "ISACA"],
    createdAt: item.publishedAt || new Date().toISOString(),
    updatedAt: item.publishedAt || new Date().toISOString(),
  }));

  const seededCommittee = committeeData.map((m, index) => ({
    ...m,
    order: index + 1,
    archived: false,
  }));

  const seededProjects = projectsData.map((p, index) => ({
    ...p,
    order: index + 1,
    archived: false,
  }));

  const seededTeam: TeamMember[] = fullCommitteeMembers.map((m, index) => ({
    id: m.id || `team-${index + 1}`,
    name: m.name,
    role: m.role,
    image: m.image,
    description: m.description,
    socialLinks: m.socialLinks || {},
    order: index + 1,
    archived: false,
    visible: true,
  }));

  return {
    users: [
      {
        id: "usr-admin-1",
        email: "admin@isaca.sltc.lk",
        passwordHash: superAdmin.hash,
        salt: superAdmin.salt,
        name: "SLTC ISACA Super Admin",
        role: "SUPER_ADMIN",
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
      },
      {
        id: "usr-chief-1",
        email: "chief.editor@isaca.sltc.lk",
        passwordHash: chiefEditor.hash,
        salt: chiefEditor.salt,
        name: "Devindi Silva (Chief Editor)",
        role: "CHIEF_EDITOR",
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
      },
      {
        id: "usr-editor-1",
        email: "news.editor@isaca.sltc.lk",
        passwordHash: newsEditor.hash,
        salt: newsEditor.salt,
        name: "Naveen Perera (News Editor)",
        role: "NEWS_EDITOR",
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
      },
      {
        id: "usr-contrib-1",
        email: "contributor@isaca.sltc.lk",
        passwordHash: contributor.hash,
        salt: contributor.salt,
        name: "Sanduni Fernando (News Contributor)",
        role: "NEWS_CONTRIBUTOR",
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
      },
    ],
    siteSettings: defaultSiteSettings,
    theme: defaultTheme,
    themeDraft: { ...defaultTheme, isDraft: true },
    themeVersions: [
      {
        id: "ver-1",
        version: 1,
        label: "Default Brand Baseline",
        config: defaultTheme,
        savedBy: "Super Admin",
        createdAt: new Date().toISOString(),
      },
    ],
    media: [
      {
        id: "med-logo-1",
        filename: "isaca_full_logo.png",
        originalName: "isaca_full_logo.png",
        mimeType: "image/png",
        size: 45000,
        url: "/isaca_full_logo.png",
        altText: "Official ISACA Student Group Logo",
        category: "logo",
        uploadedBy: "System",
        uploadedAt: new Date().toISOString(),
      },
      {
        id: "med-logo-2",
        filename: "isaca_transparent.png",
        originalName: "isaca_transparent.png",
        mimeType: "image/png",
        size: 38000,
        url: "/isaca_transparent.png",
        altText: "ISACA Transparent Navbar Emblem",
        category: "logo",
        uploadedBy: "System",
        uploadedAt: new Date().toISOString(),
      },
      {
        id: "med-hero-1",
        filename: "cyber_hero.jpg",
        originalName: "cyber_hero.jpg",
        mimeType: "image/jpeg",
        size: 180000,
        url: "/cyber_hero.jpg",
        altText: "SLTC Cyber Lab Ambient Background",
        category: "hero",
        uploadedBy: "System",
        uploadedAt: new Date().toISOString(),
      },
      {
        id: "med-about-1",
        filename: "about.jpg",
        originalName: "about.jpg",
        mimeType: "image/jpeg",
        size: 154000,
        url: "/about.jpg",
        altText: "ISACA Committee Team Showcase",
        category: "general",
        uploadedBy: "System",
        uploadedAt: new Date().toISOString(),
      },
    ],
    team: seededTeam,
    committee: seededCommittee,
    projects: seededProjects,
    messages: [
      {
        id: "msg-seed-1",
        name: "Hirun Senaratne",
        email: "hirun.s@sltc.ac.lk",
        studentId: "IT220894",
        message: "Hello ISACA Team, I am interested in joining the upcoming ethical hacking bootcamp and CTF competitions. How can I enroll in the technical track?",
        status: "unread",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
      },
      {
        id: "msg-seed-2",
        name: "Rashmika Weerasinghe",
        email: "rashmika.w@industrypartners.lk",
        message: "Greetings from TechSecurity Partners. We would like to discuss sponsoring the next ISACA Cyber Summit and conducting an industry guest session on Cloud Forensics.",
        status: "read",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
        notes: "Reviewed by President. Forwarded to VP for sponsorship prospectus follow-up.",
      },
    ],
    news: seededNews,
    newsCategories: [...newsCategories],
    newsReviews: [],
    auditLogs: [
      {
        id: "audit-init",
        userId: "usr-admin-1",
        userName: "SLTC ISACA Super Admin",
        userRole: "SUPER_ADMIN",
        action: "SYSTEM_INITIALIZED",
        resource: "SYSTEM",
        details: "Centralized Website Administration System initialized with secure defaults.",
        ip: "127.0.0.1",
        timestamp: new Date().toISOString(),
      },
    ],
    homepage: defaultHomepageConfig,
    aboutContent: defaultAboutConfig,
  };
}

function runDbMigrations(db: AppDatabase): boolean {
  let modified = false;

  // Self-healing migration for team collection
  if (!db.team || db.team.length === 0) {
    db.team = fullCommitteeMembers.map((m, index) => ({
      id: m.id || `team-${index + 1}`,
      name: m.name,
      role: m.role,
      image: m.image,
      description: m.description,
      socialLinks: m.socialLinks || {},
      order: index + 1,
      archived: false,
      visible: true,
    }));
    modified = true;
  }

  // Self-healing migration for standard 3-tier admin accounts
  if (!db.users.some((u) => u.email === "content.admin@isaca.sltc.lk")) {
    const contentAdmin = hashPasswordHelper("ContentAdmin2026!");
    db.users.push({
      id: "usr-content-1",
      email: "content.admin@isaca.sltc.lk",
      passwordHash: contentAdmin.hash,
      salt: contentAdmin.salt,
      name: "Devindi Silva (Content Admin)",
      role: "CONTENT_ADMIN",
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
    });
    modified = true;
  }

  if (!db.users.some((u) => u.email === "viewer@isaca.sltc.lk")) {
    const viewer = hashPasswordHelper("ViewerPassword2026!");
    db.users.push({
      id: "usr-viewer-1",
      email: "viewer@isaca.sltc.lk",
      passwordHash: viewer.hash,
      salt: viewer.salt,
      name: "Auditor Guest (Viewer)",
      role: "VIEWER",
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
    });
    modified = true;
  }

  return modified;
}

async function readLocalSeedFile(): Promise<AppDatabase | null> {
  const candidates = process.env.VERCEL ? [VERCEL_TMP_DB_FILE, DB_FILE] : [DB_FILE];
  for (const filePath of candidates) {
    try {
      const content = await fs.readFile(filePath, "utf-8");
      return JSON.parse(content) as AppDatabase;
    } catch {
      // Try next candidate
    }
  }
  return null;
}

async function writeAtomicFile(dir: string, targetFile: string, tmpFile: string, serialized: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
  let written = false;

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      await fs.writeFile(tmpFile, serialized, "utf-8");
      await fs.rename(tmpFile, targetFile);
      written = true;
      break;
    } catch (renameErr: unknown) {
      const code = (renameErr as { code?: string })?.code;
      if (code === "EPERM" || code === "EBUSY") {
        await new Promise((r) => setTimeout(r, 60 * (attempt + 1)));
      } else {
        throw renameErr;
      }
    }
  }

  if (!written) {
    try {
      await fs.copyFile(tmpFile, targetFile);
      await fs.unlink(tmpFile).catch(() => {});
    } catch {
      await fs.writeFile(targetFile, serialized, "utf-8");
    }
  }
}

export async function getDb(): Promise<AppDatabase> {
  assertPersistentStorageConfigured();

  if (getKvConfig()) {
    const remoteRev = await getDbRevisionAsync();
    if (memoryDb && typeof memoryDb.revision === "number" && memoryDb.revision >= remoteRev) {
      return memoryDb;
    }

    const remoteRaw = await kvCommand<string>(["GET", KV_DB_KEY]);
    if (remoteRaw) {
      try {
        const parsed = JSON.parse(remoteRaw) as AppDatabase;
        if (parsed.revision) {
          globalForDb.__isacaDbRevision = parsed.revision;
        }
        memoryDb = parsed;
        if (runDbMigrations(memoryDb)) {
          await saveDb(memoryDb);
        }
        return memoryDb;
      } catch (err) {
        console.error("[Database/KV] Failed to parse remote DB:", err);
      }
    }

    // Seed KV from bundled storage.json or defaults on first boot
    const seed = (await readLocalSeedFile()) || createInitialDatabase();
    runDbMigrations(seed);
    await saveDb(seed);
    return seed;
  }

  if (memoryDb) {
    return memoryDb;
  }

  const fileDb = await readLocalSeedFile();
  if (fileDb) {
    memoryDb = fileDb;
    if (fileDb.revision) {
      globalForDb.__isacaDbRevision = fileDb.revision;
    }
    if (runDbMigrations(memoryDb)) {
      await saveDb(memoryDb);
    }
    return memoryDb;
  }

  // Initialize fresh database if no readable seed exists
  memoryDb = createInitialDatabase();
  await saveDb(memoryDb);
  return memoryDb;
}

export async function saveDb(db: AppDatabase): Promise<void> {
  assertPersistentStorageConfigured();

  const nextRevision = notifyDbUpdated(db.revision);
  db.revision = nextRevision;
  memoryDb = db;

  // Queue writes sequentially to prevent races across concurrent requests
  writeQueue = writeQueue.catch(() => {}).then(async () => {
    const serialized = JSON.stringify(db, null, 2);

    if (getKvConfig()) {
      const savedDb = await kvCommand<string>(["SET", KV_DB_KEY, serialized]);
      if (savedDb !== "OK") {
        throw new Error("Database save failed: Upstash did not confirm the content write.");
      }
      const savedRevision = await kvCommand<string>(["SET", KV_REV_KEY, String(nextRevision)]);
      if (savedRevision !== "OK") {
        throw new Error("Database save failed: Upstash did not confirm the revision update.");
      }
      return;
    }

    if (process.env.VERCEL) {
      throw new Error("Persistent content storage is not configured for this Vercel deployment.");
    }

    try {
      await writeAtomicFile(DB_DIR, DB_FILE, DB_TMP_FILE, serialized);
    } catch (err: unknown) {
      console.error("[Database] Failed to save DB to disk:", err);
      throw err;
    }
  });

  return writeQueue;
}
