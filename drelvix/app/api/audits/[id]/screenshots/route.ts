import { NextResponse } from 'next/server';
import { getAuditRecord } from '@/db';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const audit = await getAuditRecord(id);
  if (!audit) {
    return NextResponse.json({ screenshotUrl: null }, { status: 404 });
  }
  return NextResponse.json(
    { screenshotUrl: audit.screenshotUrl ?? null },
    { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } }
  );
}
