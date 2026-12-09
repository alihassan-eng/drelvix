import {
  pgTable,
  uuid,
  text,
  integer,
  jsonb,
  boolean,
  timestamp,
} from 'drizzle-orm/pg-core';

export type AuditIssue = {
  id: string;
  category: 'PERFORMANCE' | 'SECURITY' | 'SEO' | 'UI_UX';
  severity: 'CRITICAL' | 'WARNING';
  title: string;
  businessImpact: string;
  technicalFix: string | null;
};

// 1. تمام اسکین رپورٹس کا ریکارڈ
export const audits = pgTable('audits', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id'),
  targetUrl: text('target_url').notNull(),
  status: text('status').notNull().default('PENDING'),
  errorMessage: text('error_message'),

  overallScore: integer('overall_score'),
  performanceScore: integer('performance_score'),
  securityScore: integer('security_score'),
  seoScore: integer('seo_score'),
  loadTimeMs: integer('load_time_ms'),

  screenshotUrl: text('screenshot_url'),
  issues: jsonb('issues').$type<AuditIssue[]>(),

  isUnlocked: boolean('is_unlocked').default(false).notNull(),
  paymentId: text('payment_id'),
  leadEmail: text('lead_email'),

  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. ممکنہ گاہکوں (Leads) کا ریکارڈ
export const leads = pgTable('leads', {
  id: uuid('id').defaultRandom().primaryKey(),
  auditId: uuid('audit_id')
    .references(() => audits.id)
    .notNull(),
  email: text('email').notNull(),
  targetUrl: text('target_url').notNull(),
  status: text('status').default('NEW').notNull(), // NEW | CONTACTED | CLOSED
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 3. پیڈ کلائنٹس ($499 اور $799+) اور آٹومیٹک شیڈول کا ریکارڈ (ایڈمن ڈیش بورڈ کے لیے)
export const monitoredSites = pgTable('monitored_sites', {
  id: uuid('id').defaultRandom().primaryKey(),
  clientName: text('client_name').notNull(),
  clientEmail: text('client_email').notNull(),
  targetUrl: text('target_url').notNull(),

  planTier: text('plan_tier').default('GUARD_799').notNull(), // SPRINT_499 | GUARD_799
  scanMode: text('scan_mode').default('FULL_SITE').notNull(), // SMART_5 | FULL_SITE
  intervalHours: integer('interval_hours').default(12).notNull(), // 6, 12, 24, or 0 (manual)
  isActive: boolean('is_active').default(true).notNull(),

  lastAuditId: uuid('last_audit_id'),
  lastScore: integer('last_score'),
  lastStatus: text('last_status').default('READY').notNull(), // READY | SCANNING | ALERT
  lastScannedAt: timestamp('last_scanned_at'),

  createdAt: timestamp('created_at').defaultNow().notNull(),
});
