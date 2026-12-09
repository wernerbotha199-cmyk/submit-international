-- Per-user notification preferences (WhatsApp Alerts page) and Document Vault analysis results.
CREATE TABLE IF NOT EXISTS notification_preferences (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  company_id TEXT REFERENCES companies(id) ON DELETE CASCADE,
  preferences TEXT NOT NULL DEFAULT '{}',
  phone_number TEXT,
  whatsapp_number TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

ALTER TABLE documents ADD COLUMN extraction_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE documents ADD COLUMN ai_analysis TEXT;
