import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';
import { testConnection } from './config/database.js';
import { assertProductionReady } from './config/runtimeConfig.js';

const PORT = Number(process.env.PORT || 5000);
const HOST = process.env.HOST || '127.0.0.1';

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    await assertProductionReady(process.env, testConnection);
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`SubMIT International API listening at http://${HOST}:${PORT}`);
    console.log('Authentication and company records require a configured PostgreSQL database.');
  });

  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((error) => {
  console.error(`SubMIT startup failed: ${error.message}`);
  process.exitCode = 1;
});
