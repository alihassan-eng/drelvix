import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { sql } from 'drizzle-orm';
import * as schema from './schema';

const isLocalDev = process.env.NODE_ENV === 'development';
const LOCAL_DB_FILE = path.join(process.cwd(), '.local-audits.json');
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const client = neon(process.env.DATABASE_URL!);
export const db = drizzle(client, { schema });

type AuditRow = typeof schema.audits.$inferSelect;

export function extractBaseDomain(rawUrl: string): string {
  try {
    const normalized = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
    return new URL(normalized).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return rawUrl.toLowerCase().replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  }
}

async function readLocalAudits(): Promise<AuditRow[]> {
  try {
    const raw = await fs.readFile(LOCAL_DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writeLocalAudits(rows: AuditRow[]) {
  await fs.writeFile(LOCAL_DB_FILE, JSON.stringify(rows, null, 2), 'utf-8');
}

export async function hasActiveSevenDayPass(targetUrl: string): Promise<string | null> {
  const domain = extractBaseDomain(targetUrl);
  if (!domain) return null;
  const cutoff = new Date(Date.now() - SEVEN_DAYS_MS);

  if (isLocalDev) {
    const rows = await readLocalAudits();
    const active = rows.find(
      (r) =>
        r.isUnlocked &&
        r.paymentId !== '7day-domain-pass' &&
        extractBaseDomain(r.targetUrl) === domain &&
        new Date(r.createdAt) >= cutoff
    );
    return active ? `7day-pass:${active.id.slice(0, 8)}` : null;
  }

  const recentUnlocked = await db
    .select({
      id: schema.audits.id,
      targetUrl: schema.audits.targetUrl,
      paymentId: schema.audits.paymentId,
    })
    .from(schema.audits)
    .where(
      sql`${schema.audits.isUnlocked} = true AND ${schema.audits.createdAt} >= ${cutoff}` as never
    );

  const match = recentUnlocked.find(
    (r) =>
      r.paymentId !== '7day-domain-pass' &&
      extractBaseDomain(r.targetUrl) === domain
  );

  return match ? `7day-pass:${match.id.slice(0, 8)}` : null;
}

export async function createAuditRecord(targetUrl: string) {
  const activePassId = await hasActiveSevenDayPass(targetUrl);
  const autoUnlocked = Boolean(activePassId);

  if (isLocalDev) {
    const rows = await readLocalAudits();
    const id = crypto.randomUUID();
    rows.push({
      id,
      userId: null,
      targetUrl,
      status: 'PENDING',
      errorMessage: null,
      overallScore: null,
      performanceScore: null,
      securityScore: null,
      seoScore: null,
      loadTimeMs: null,
      screenshotUrl: null,
      issues: null,
      isUnlocked: autoUnlocked,
      paymentId: activePassId,
      leadEmail: null,
      createdAt: new Date(),
    });
    await writeLocalAudits(rows);
    return { id };
  }

  const [created] = await db
    .insert(schema.audits)
    .values({
      targetUrl,
      status: 'PENDING',
      isUnlocked: autoUnlocked,
      paymentId: activePassId,
    })
    .returning({ id: schema.audits.id });
  return created;
}

export async function getAuditRecord(id: string) {
  if (isLocalDev) {
    const rows = await readLocalAudits();
    return rows.find((r) => r.id === id);
  }

  const [audit] = await db
    .select()
    .from(schema.audits)
    .where(sql`${schema.audits.id} = ${id}` as never);
  return audit;
}

export async function updateAuditRecord(
  id: string,
  data: Partial<typeof schema.audits.$inferInsert>,
) {
  if (isLocalDev) {
    const rows = await readLocalAudits();
    const idx = rows.findIndex((r) => r.id === id);
    if (idx !== -1) {
      rows[idx] = { ...rows[idx], ...data };
      await writeLocalAudits(rows);
    }
    return;
  }

  await db
    .update(schema.audits)
    .set(data)
    .where(sql`${schema.audits.id} = ${id}` as never);
}
