-- SubMIT International shared multi-jurisdiction runtime foundation (SQLite).
-- Apply with: npm run migrate

CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  owner_user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  country_code TEXT NOT NULL CHECK (length(country_code) = 2),
  registration_number TEXT,
  entity_type TEXT,
  tax_reference TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS companies_owner_idx ON companies(owner_user_id);
CREATE INDEX IF NOT EXISTS companies_country_idx ON companies(country_code);

CREATE TABLE IF NOT EXISTS compliance_obligations (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  country_code TEXT NOT NULL,
  module_key TEXT NOT NULL,
  obligation_code TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  cadence TEXT NOT NULL DEFAULT 'ad-hoc'
    CHECK (cadence IN ('daily','weekly','monthly','quarterly','annual','ad-hoc')),
  effective_from TEXT,
  effective_to TEXT,
  source_references TEXT NOT NULL DEFAULT '[]',
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified','research','legally-reviewed','production-verified')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  created_by_user_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(company_id, obligation_code, effective_from)
);
CREATE INDEX IF NOT EXISTS compliance_obligations_company_idx ON compliance_obligations(company_id,is_active);
CREATE INDEX IF NOT EXISTS compliance_obligations_jurisdiction_idx ON compliance_obligations(country_code,module_key);

CREATE TABLE IF NOT EXISTS compliance_tasks (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  obligation_id TEXT REFERENCES compliance_obligations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_date TEXT,
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','in_progress','blocked','completed','waived')),
  priority TEXT NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low','normal','high','critical')),
  assigned_user_id TEXT,
  created_by_user_id TEXT,
  completed_at TEXT,
  evidence TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS compliance_tasks_company_due_idx ON compliance_tasks(company_id,due_date,status);
CREATE INDEX IF NOT EXISTS compliance_tasks_obligation_idx ON compliance_tasks(obligation_id);

CREATE TABLE IF NOT EXISTS audit_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_user_id TEXT NOT NULL,
  action VARCHAR(120) NOT NULL,
  resource_type VARCHAR(80) NOT NULL,
  resource_id TEXT NOT NULL,
  jurisdiction_code CHAR(2),
  details TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS audit_events_resource_idx ON audit_events(resource_type,resource_id,occurred_at DESC);
CREATE INDEX IF NOT EXISTS audit_events_actor_idx ON audit_events(actor_user_id,occurred_at DESC);
