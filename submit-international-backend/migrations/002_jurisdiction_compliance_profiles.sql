-- Jurisdiction compliance profiles (SQLite JSON text).
-- Apply with: npm run migrate

CREATE TABLE IF NOT EXISTS jurisdiction_compliance_profiles (
  country_code TEXT PRIMARY KEY CHECK (length(country_code) = 2),
  batch_id TEXT NOT NULL,
  research_as_of TEXT,
  coverage_status TEXT NOT NULL,
  source_hash TEXT NOT NULL,
  profile TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS jurisdiction_profiles_status_idx
  ON jurisdiction_compliance_profiles(coverage_status);
CREATE INDEX IF NOT EXISTS jurisdiction_profiles_profile_idx
  ON jurisdiction_compliance_profiles(country_code);

CREATE TABLE IF NOT EXISTS jurisdiction_compliance_profile_versions (
  country_code TEXT NOT NULL CHECK (length(country_code) = 2),
  batch_id TEXT NOT NULL,
  research_as_of TEXT,
  coverage_status TEXT NOT NULL,
  source_hash TEXT NOT NULL,
  profile TEXT NOT NULL,
  imported_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (country_code, source_hash)
);

CREATE INDEX IF NOT EXISTS jurisdiction_profile_versions_country_idx
  ON jurisdiction_compliance_profile_versions(country_code, imported_at DESC);