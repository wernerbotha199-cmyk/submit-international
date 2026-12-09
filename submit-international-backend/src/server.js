import './config/env.js';
import app from './app.js';
import db, { testConnection } from './config/database.js';
import { seedDatabase } from './config/seed.js';
import { assertProductionReady } from './config/runtimeConfig.js';

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '127.0.0.1';

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    await assertProductionReady(process.env, testConnection);
  }

  try { seedDatabase(db); } catch (error) { console.error(`Base data seeding failed: ${error.message}`); }

  const server = app.listen(PORT, HOST, () => {
    console.log(`SubMIT International API listening at http://${HOST}:${PORT}`);
    console.log('Authentication and company records use the local SQLite database.');
  });

  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((error) => {
  console.error(`SubMIT startup failed: ${error.message}`);
  process.exitCode = 1;
});
