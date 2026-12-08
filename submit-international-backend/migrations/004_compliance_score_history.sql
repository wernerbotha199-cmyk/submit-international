-- Compliance score history for the dashboard trend and audit trail.
-- Apply with: npm run migrate

CREATE TABLE IF NOT EXISTS compliance_score_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  score REAL NOT NULL,
  captured_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS compliance_score_history_company_idx
  ON compliance_score_history(company_id, captured_at DESC);