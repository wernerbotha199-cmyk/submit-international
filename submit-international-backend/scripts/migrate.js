import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db, { closeConnection, migrateDatabase } from '../src/config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrate() {
  migrateDatabase();
  console.log(`SQLite database ready: ${db.filename}`);
  console.log(`Migrations directory: ${path.join(__dirname, '..', 'migrations')}`);
}

migrate()
  .catch((error) => {
    console.error(`Database migrations failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(closeConnection);
