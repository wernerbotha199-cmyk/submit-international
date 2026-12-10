import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db, { closeConnection, migrateDatabase } from '../src/config/database.js';
import { seedDatabase } from '../src/config/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Used by the desktop installer on every launch: create/upgrade the schema, then seed base data.
// Lines starting with "[setup] step:" drive the progress checklist in the setup wizard.
async function migrate() {
  console.log('[setup] step:create Opening the SQLite database');
  await db.oneOrNone('SELECT 1 AS ok');
  console.log('[setup] step:migrate Applying the compliance schema');
  migrateDatabase();
  const applied = db.sqlite.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n;
  console.log('[setup] step:seed Seeding rules, catalogue and settings');
  const seeded = seedDatabase(db);
  console.log('[setup] step:connect Verifying the database');
  const check = db.sqlite.pragma('quick_check', { simple: true });
  if (check !== 'ok') throw new Error(`Database integrity check failed: ${check}`);
  const tables = db.sqlite.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table'").get().n;
  console.log(`[setup] step:done ${applied} migrations, ${tables} tables, integrity ok`);
  console.log(`SQLite database ready: ${db.filename} (${applied} migrations applied)`);
  if (seeded.promotedSuperAdmin) console.log(`Platform administrator: ${seeded.promotedSuperAdmin}`);
  console.log(`Migrations directory: ${path.join(__dirname, '..', 'migrations')}`);
}

migrate()
  .catch((error) => {
    console.error(`Database setup failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(closeConnection);
