-- Durable user/company identity and account onboarding (SQLite).
-- Apply through `npm run migrate`.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  email VARCHAR(254) NOT NULL,
  password_hash TEXT NOT NULL,
  first_name VARCHAR(120) NOT NULL,
  last_name VARCHAR(120) NOT NULL,
  company_name VARCHAR(200) NOT NULL,
  role VARCHAR(40) NOT NULL DEFAULT 'admin',
  company_id TEXT REFERENCES companies(id) ON DELETE SET NULL,
  preferred_country_code VARCHAR(2) NOT NULL DEFAULT 'ZA',
  preferred_locale VARCHAR(16) NOT NULL DEFAULT 'en-ZA',
  onboarding_complete INTEGER NOT NULL DEFAULT 0,
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS users_company_idx ON users(company_id);