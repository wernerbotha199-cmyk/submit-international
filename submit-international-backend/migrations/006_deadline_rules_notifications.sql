-- Rules-driven deadlines, deadline notifications and document integrity hashes.
ALTER TABLE companies ADD COLUMN fiscal_year_end_month INTEGER NOT NULL DEFAULT 12
  CHECK (fiscal_year_end_month BETWEEN 1 AND 12);
ALTER TABLE compliance_obligations ADD COLUMN deadline_rule TEXT;
ALTER TABLE compliance_tasks ADD COLUMN period_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS compliance_tasks_obligation_period_idx
  ON compliance_tasks(obligation_id, period_key) WHERE period_key IS NOT NULL;
ALTER TABLE documents ADD COLUMN sha256 TEXT;

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  task_id TEXT REFERENCES compliance_tasks(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  dedupe_key TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(company_id, dedupe_key)
);
CREATE INDEX IF NOT EXISTS notifications_company_idx ON notifications(company_id, is_read, created_at DESC);
