import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db, { closeConnection, migrateDatabase } from '../src/config/database.js';
import { seedDatabase } from '../src/config/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Used by the desktop installer on every launch: create/upgrade the schema, then seed base data.
async function migrate() {
  migrateDatabase();
  const applied = db.sqlite.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n;
  const seeded = seedDatabase(db);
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
