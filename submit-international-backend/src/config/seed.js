// Base data for a SubMIT installation. Idempotent: safe to run on every launch, on a fresh
// database and on databases from older versions. Reference data (countries, compliance
// catalogue, deadline rules, ZA baseline) ships as bundled JSON and is read at runtime;
// per-company obligations are created when a company finishes onboarding.
export function seedDatabase(db) {
  const sqlite = db.sqlite;
  const summary = { aiSettings: false, promotedSuperAdmin: null };

  // Workspace-wide AI settings row (Google AI Studio is the default primary provider).
  const ai = sqlite.prepare('INSERT OR IGNORE INTO ai_provider_settings (id, provider, model) VALUES (1, ?, ?)').run('gemini', 'gemma-4-31b-it');
  summary.aiSettings = ai.changes > 0;
  // Older installs default to the OpenRouter-only setup; move to the new default primary
  // unless the administrator already saved an OpenRouter key.
  const legacy = sqlite.prepare("SELECT provider FROM ai_provider_settings WHERE id = 1").get();
  const hasOpenRouterKey = sqlite.prepare("SELECT 1 FROM ai_provider_keys WHERE provider = 'openrouter' AND api_key_encrypted IS NOT NULL").get();
  if (legacy?.provider === 'openrouter' && !hasOpenRouterKey) {
    sqlite.prepare("UPDATE ai_provider_settings SET provider = 'gemini', model = 'gemma-4-31b-it' WHERE id = 1").run();
  }

  // Every installation needs a platform super admin. On a desktop install the oldest account
  // belongs to the person who installed SubMIT, so promote it when none exists.
  const hasSuperAdmin = sqlite.prepare('SELECT 1 FROM users WHERE is_super_admin = 1 AND is_active = 1 LIMIT 1').get();
  if (!hasSuperAdmin) {
    const first = sqlite.prepare('SELECT id, email FROM users WHERE is_active = 1 ORDER BY created_at ASC, rowid ASC LIMIT 1').get();
    if (first) {
      sqlite.prepare("UPDATE users SET is_super_admin = 1, role = 'admin', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?").run(first.id);
      summary.promotedSuperAdmin = first.email;
    }
  }
  return summary;
}
