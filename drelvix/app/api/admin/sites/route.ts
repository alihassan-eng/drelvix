import { after } from 'next/server';
import { runAuditDirect } from '@/lib/run-audit-direct';
import { NextResponse } from 'next/server';
import { db } from '@/db';
import { audits, monitoredSites } from '@/db/schema';
import { inngest } from '@/inngest/client';
import { desc, eq } from 'drizzle-orm';
import type { ScanMode } from '@/lib/xray-engine';

function isAuthorized(req: Request): boolean {
  const secret = process.env.ADMIN_SECRET_KEY;
  if (!secret) return false;
  const provided = req.headers.get('x-admin-key') || '';
  return provided === secret;
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized Admin Access' }, { status: 401 });
  }
  const sites = await db.select().from(monitoredSites).orderBy(desc(monitoredSites.createdAt));
  return NextResponse.json({ sites });
}

export async function POST(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized Admin Access' }, { status: 401 });
  }

  const body = await req.json();
  const { clientName, clientEmail, targetUrl, planTier, scanMode, intervalHours } = body;

  if (!clientName || !clientEmail || !targetUrl) {
    return NextResponse.json({ error: 'Client name, email, and URL are required.' }, { status: 400 });
  }

  const cleanUrl = targetUrl.startsWith('http') ? targetUrl.trim() : `https://${targetUrl.trim()}`;

  const [created] = await db
    .insert(monitoredSites)
    .values({
      clientName: String(clientName).trim(),
      clientEmail: String(clientEmail).trim(),
      targetUrl: cleanUrl,
      planTier: planTier === 'SPRINT_499' ? 'SPRINT_499' : 'GUARD_799',
      scanMode: scanMode === 'SMART_5' ? 'SMART_5' : 'FULL_SITE',
      intervalHours: Number(intervalHours ?? 12),
      isActive: true,
      lastStatus: 'READY',
    })
    .returning();

  return NextResponse.json({ site: created });
}

export async function PATCH(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized Admin Access' }, { status: 401 });
  }

  const body = await req.json();
  const { id, action, intervalHours, isActive } = body;
  if (!id) return NextResponse.json({ error: 'Site ID is required.' }, { status: 400 });

  const existing = await db.select().from(monitoredSites).where(eq(monitoredSites.id, id));
  const site = existing.at(0);
  if (!site) return NextResponse.json({ error: 'Site not found.' }, { status: 404 });

  if (action === 'RUN_NOW') {
    const [newAudit] = await db
      .insert(audits)
      .values({
        targetUrl: site.targetUrl,
        status: 'PENDING',
        isUnlocked: true,
        leadEmail: site.clientEmail,
      })
      .returning();

    await db
      .update(monitoredSites)
      .set({ lastStatus: 'SCANNING', lastAuditId: newAudit.id })
      .where(eq(monitoredSites.id, site.id));

    const jobPayload = {
      auditId: newAudit.id,
      targetUrl: site.targetUrl,
      scanMode: (site.scanMode as ScanMode) || 'FULL_SITE',
      monitoredSiteId: site.id,
    };
    if (process.env.NODE_ENV === 'production' && process.env.INNGEST_EVENT_KEY) {
      await inngest.send({ name: 'audit/started', data: jobPayload });
    } else {
      after(async () => { await runAuditDirect(jobPayload) });
    }

    return NextResponse.json({ triggered: true, auditId: newAudit.id });
  }

  const updates: Partial<typeof monitoredSites.$inferInsert> = {};
  if (typeof intervalHours === 'number') updates.intervalHours = intervalHours;
  if (typeof isActive === 'boolean') updates.isActive = isActive;

  await db.update(monitoredSites).set(updates).where(eq(monitoredSites.id, site.id));
  return NextResponse.json({ updated: true });
}

export async function DELETE(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized Admin Access' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  await db.delete(monitoredSites).where(eq(monitoredSites.id, id));
  return NextResponse.json({ deleted: true });
}
