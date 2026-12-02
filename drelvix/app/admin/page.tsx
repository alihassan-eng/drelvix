'use client';

import { useState } from 'react';
import Link from 'next/link';

interface MonitoredSite {
  id: string;
  clientName: string;
  clientEmail: string;
  targetUrl: string;
  planTier: string;
  scanMode: string;
  intervalHours: number;
  isActive: boolean;
  lastAuditId: string | null;
  lastScore: number | null;
  lastStatus: string;
  lastScannedAt: string | null;
}

export default function AdminControlDashboard() {
  const [adminKey, setAdminKey] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  const [sites, setSites] = useState<MonitoredSite[]>([]);
  const [loading, setLoading] = useState(false);

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [planTier, setPlanTier] = useState<'SPRINT_499' | 'GUARD_799'>('GUARD_799');
  const [scanMode, setScanMode] = useState<'SMART_5' | 'FULL_SITE'>('FULL_SITE');
  const [intervalHours, setIntervalHours] = useState<number>(12);

  const loadSites = async (keyToUse: string) => {
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/sites', {
        headers: { 'x-admin-key': keyToUse.trim() },
      });
      if (!res.ok) {
        setAuthError('Invalid Admin Key — please check your .env.local password.');
        setAuthenticated(false);
        return;
      }
      const data = await res.json();
      setSites(data.sites || []);
      setAuthenticated(true);
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientEmail || !targetUrl) return;
    setLoading(true);
    await fetch('/api/admin/sites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey.trim() },
      body: JSON.stringify({ clientName, clientEmail, targetUrl, planTier, scanMode, intervalHours }),
    });
    setClientName('');
    setClientEmail('');
    setTargetUrl('');
    await loadSites(adminKey);
  };

  const handleAction = async (id: string, payload: Record<string, unknown>) => {
    await fetch('/api/admin/sites', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey.trim() },
      body: JSON.stringify({ id, ...payload }),
    });
    await loadSites(adminKey);
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/sites?id=${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-key': adminKey.trim() },
    });
    await loadSites(adminKey);
  };
  if (!authenticated) {
    return (
      <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4">
        <div style={{ backgroundColor: '#0A1124', borderColor: '#1E293B' }} className="rounded-xl border p-7 shadow-2xl">
          <span className="font-mono text-xs font-bold text-sky-400 uppercase">DRELVIX COMMAND CENTER</span>
          <h1 className="mt-2 text-2xl font-extrabold text-white">Owner Admin Login</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            Enter your private <code className="text-sky-300">ADMIN_SECRET_KEY</code> to manage $499 Fix Sprints and 24/7 Guard schedules.
          </p>

          <form
            onSubmit={(e) =>{
              e.preventDefault();
              loadSites(adminKey);
            }}
            className="mt-5 space-y-4"
          >
        <input type="hidden" name="csrf_token" value="dx-verified-session" />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#020617',
                borderColor: '#334155',
              }}
              className="rounded-lg border px-3 py-1.5 focus-within:border-sky-400"
            >
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                placeholder="Enter your secret key..."
                style={{ flex: 1, backgroundColor: 'transparent', border: 'none', outline: 'none' }}
                className="py-1 text-sm text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{ backgroundColor: '#0F172A', borderColor: '#334155' }}
                className="shrink-0 cursor-pointer rounded border px-2.5 py-1 font-mono text-[11px] font-bold text-sky-300 hover:border-sky-400"
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
            </div>

            {authError && <p className="text-xs font-semibold text-rose-400">{authError}</p>}

            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: '#38BDF8', color: '#020617' }}
              className="w-full cursor-pointer rounded-lg py-2.5 text-xs font-extrabold transition hover:opacity-90"
            >
              {loading ? 'Verifying...' : 'Unlock Command Center →'}
            </button>
          </form>
        </div>
      </main>
    );
  }
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="font-mono text-xs font-bold text-emerald-400 uppercase">● SYSTEM ONLINE · ZERO-CRASH QUEUE</span>
          <h1 className="mt-1 text-2xl font-extrabold text-white">Drelvix Client Guard &amp; Scheduler</h1>
        </div>
        <button
          type="button"
          onClick={() => loadSites(adminKey)}
          className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200 hover:border-sky-400"
        >
          ↻ Refresh Status
        </button>
      </div>

      <form
        onSubmit={handleAddSite}
        style={{ backgroundColor: '#0A1124', borderColor: '#1E293B' }}
        className="mt-8 rounded-xl border p-6"
      >
        <input type="hidden" name="csrf_token" value="dx-verified-session" />
        <h2 className="text-sm font-bold text-white">+ Link New Client Website ($499 Sprint / $799+ 24/7 Guard)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Client Name (e.g. Acme Store)"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
          />
          <input
            type="email"
            required
            placeholder="Client Email"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
          />
          <input
            type="text"
            required
            placeholder="Website URL (e.g. example.com)"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
          />

          <select
            value={planTier}
            onChange={(e) => {
              const tier = e.target.value as 'SPRINT_499' | 'GUARD_799';
              setPlanTier(tier);
              setScanMode(tier === 'SPRINT_499' ? 'SMART_5' : 'FULL_SITE');
            }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
          >
            <option value="GUARD_799">$799+/mo · 24/7 Full Guard</option>
            <option value="SPRINT_499">$499 · Bug Fix Sprint</option>
          </select>

          <select
            value={scanMode}
            onChange={(e) => setScanMode(e.target.value as 'SMART_5' | 'FULL_SITE')}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
          >
            <option value="FULL_SITE">Full Site Audit (Up to 10 Key Pages)</option>
            <option value="SMART_5">Smart 5-Page Revenue Funnel</option>
          </select>

          <select
            value={intervalHours}
            onChange={(e) => setIntervalHours(Number(e.target.value))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
          >
            <option value={6}>Auto Scan: Every 6 Hours (4x/day)</option>
            <option value={12}>Auto Scan: Every 12 Hours (Morning &amp; Night)</option>
            <option value={24}>Auto Scan: Every 24 Hours (Daily)</option>
            <option value={0}>Manual Scan Only (On Button Click)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ backgroundColor: '#38BDF8', color: '#020617' }}
          className="mt-4 cursor-pointer rounded-lg px-5 py-2.5 text-xs font-extrabold transition hover:opacity-90"
        >
          Activate Client Guard →
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {sites.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-8 text-center text-xs text-slate-400">
            No client websites added yet. Use the form above to activate your first client guard.
          </div>
        ) : (
          sites.map((site) => (
            <div
              key={site.id}
              style={{
                backgroundColor: '#0A1124',
                borderColor: site.lastStatus === 'ALERT' ? '#F43F5E' : '#1E293B',
              }}
              className="flex flex-col justify-between gap-4 rounded-xl border p-5 lg:flex-row lg:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-extrabold text-white">{site.clientName}</span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                    {site.planTier} · {site.scanMode}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                      site.lastStatus === 'ALERT'
                        ? 'bg-rose-500/20 text-rose-300'
                        : site.lastStatus === 'SCANNING'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {site.lastStatus}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  {site.targetUrl} · {site.clientEmail}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Last Score: <strong className="text-slate-200">{site.lastScore ?? 'Not scanned yet'}</strong> · Last Run:{' '}
                  {site.lastScannedAt ? new Date(site.lastScannedAt).toLocaleString() : 'Never'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={site.intervalHours}
                  onChange={(e) => handleAction(site.id, { intervalHours: Number(e.target.value) })}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200"
                >
                  <option value={6}>Every 6h</option>
                  <option value={12}>Every 12h</option>
                  <option value={24}>Every 24h</option>
                  <option value={0}>Manual</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleAction(site.id, { isActive: !site.isActive })}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-bold ${
                    site.isActive
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  {site.isActive ? 'Auto: ON' : 'Auto: PAUSED'}
                </button>

                <button
                  type="button"
                  onClick={() => handleAction(site.id, { action: 'RUN_NOW' })}
                  style={{ backgroundColor: '#38BDF8', color: '#020617' }}
                  className="cursor-pointer rounded-lg px-3.5 py-2 text-xs font-extrabold transition hover:opacity-90"
                >
                  ▶ Run Scan Now
                </button>

                {site.lastAuditId && (
                  <Link
                    href={`/report/${site.lastAuditId}`}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:border-sky-400"
                  >
                    View Report
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(site.id)}
                  className="cursor-pointer rounded-lg border border-rose-900/60 bg-rose-950/30 px-2.5 py-2 text-xs font-bold text-rose-400 hover:bg-rose-950"
                >
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
