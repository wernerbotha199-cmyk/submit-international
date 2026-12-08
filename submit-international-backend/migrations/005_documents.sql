-- Uploaded compliance evidence.
-- Apply with: npm run migrate

CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  requirement_id TEXT,
  category TEXT NOT NULL DEFAULT 'evidence',
  description TEXT,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT,
  size INTEGER NOT NULL DEFAULT 0,
  uploaded_by_user_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS documents_company_idx ON documents(company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS documents_requirement_idx ON documents(requirement_id);