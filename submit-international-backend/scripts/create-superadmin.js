// Create or promote a platform super admin. Credentials come from the environment so
// they never land in source control or shell history files:
//   SUPERADMIN_EMAIL=... SUPERADMIN_PASSWORD=... [SUPERADMIN_NAME="First Last"] npm run superadmin
// An existing account with that email is promoted, re-activated and given the new password.
import bcryptjs from 'bcryptjs';
import db, { closeConnection, migrateDatabase } from '../src/config/database.js';

async function main() {
  const email = String(process.env.SUPERADMIN_EMAIL || '').trim().toLowerCase();
  const password = String(process.env.SUPERADMIN_PASSWORD || '');
  const [firstName, ...rest] = String(process.env.SUPERADMIN_NAME || 'Platform Administrator').trim().split(/\s+/);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Set SUPERADMIN_EMAIL to a valid email address');
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error('SUPERADMIN_PASSWORD needs 8+ characters, an uppercase letter and a number');
  }
  migrateDatabase();
  const hash = await bcryptjs.hash(password, 12);
  const now = new Date().toISOString();
  const existing = db.sqlite.prepare('SELECT id, company_id FROM users WHERE LOWER(email) = ?').get(email);
  if (existing) {
    db.sqlite.prepare('UPDATE users SET password_hash = ?, is_super_admin = 1, is_active = 1, role = ?, updated_at = ? WHERE id = ?')
      .run(hash, 'admin', now, existing.id);
    console.log(`Promoted existing account ${email} to platform super admin.`);
    return;
  }
  const companyName = process.env.SUPERADMIN_COMPANY || 'SubMIT International';
  const tx = db.sqlite.transaction(() => {
    const user = db.sqlite.prepare(`INSERT INTO users (email, password_hash, first_name, last_name, company_name, role,
        preferred_country_code, preferred_locale, onboarding_complete, is_active, is_super_admin)
      VALUES (?, ?, ?, ?, ?, 'admin', 'ZA', 'en-ZA', 1, 1, 1) RETURNING id`)
      .get(email, hash, firstName, rest.join(' ') || 'Administrator', companyName);
    const company = db.sqlite.prepare("INSERT INTO companies (id, owner_user_id, name, country_code) VALUES (lower(hex(randomblob(16))), ?, ?, 'ZA') RETURNING id")
      .get(user.id, companyName);
    db.sqlite.prepare('UPDATE users SET company_id = ? WHERE id = ?').run(company.id, user.id);
  });
  tx();
  console.log(`Created platform super admin ${email}.`);
}

main()
  .catch((error) => { console.error(error.message); process.exitCode = 1; })
  .finally(closeConnection);
