// Base data for a SubMIT installation. Idempotent: safe to run on every launch, on a fresh
// database and on databases from older versions. Reference data (countries, compliance
// catalogue, deadline rules, ZA baseline) ships as bundled JSON and is read at runtime;
// per-company obligations are created when a company finishes onboarding.
export function seedDatabase(db) {
  const sqlite = db.sqlite;
  const summary = { aiSettings: false, promotedSuperAdmin: null };

  // Workspace-wide AI settings row. The built-in local model (bundled with the desktop app)
  // is the default primary provider: free, unlimited, no key, data stays on the PC.
  const ai = sqlite.prepare('INSERT OR IGNORE INTO ai_provider_settings (id, provider, model) VALUES (1, ?, ?)').run('local', 'reasoning-0.5b');
  summary.aiSettings = ai.changes > 0;
  // Older installs pointed at a cloud provider by default. Move them to the built-in model
  // unless the administrator saved a key for their current primary provider.
  const current = sqlite.prepare('SELECT provider FROM ai_provider_settings WHERE id = 1').get();
  if (current?.provider && current.provider !== 'local') {
    const hasKey = sqlite.prepare('SELECT 1 FROM ai_provider_keys WHERE provider = ? AND api_key_encrypted IS NOT NULL').get(current.provider);
    if (!hasKey) sqlite.prepare("UPDATE ai_provider_settings SET provider = 'local', model = 'reasoning-0.5b' WHERE id = 1").run();
  }
  // The built-in model is always registered as a provider (it is first in the fallback order).
  sqlite.prepare("INSERT OR IGNORE INTO ai_provider_keys (provider, enabled, priority) VALUES ('local', 1, 0)").run();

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
