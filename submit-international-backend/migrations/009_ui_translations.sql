-- Cached interface translations (machine-translated once per language, reviewable later).
CREATE TABLE IF NOT EXISTS ui_translations (
  locale TEXT NOT NULL,
  source_hash TEXT NOT NULL,
  source_text TEXT NOT NULL,
  translated_text TEXT NOT NULL,
  origin TEXT NOT NULL DEFAULT 'machine',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (locale, source_hash)
);
