#!/usr/bin/env node
/*
 * SubMIT PostgreSQL provisioning CLI.
 *
 * Embedded mode:
 *   node scripts/provision-postgres.cjs --mode embedded \
 *     --binDir <postgres>/bin --dataDir <userData>/pg/data \
 *     --port 55432 --database submit_international_db --user submit
 *   SUBMIT_DB_PASSWORD=... node scripts/provision-postgres.cjs ...
 *
 * External mode:
 *   node scripts/provision-postgres.cjs --mode external \
 *     --database-url postgresql://user:pass@host:5432/db
 *
 * The script is intentionally dependency-light (only `pg`) so it can run before the
 * backend and inside the packaged app. It prints one JSON result object to stdout and
 * human-readable progress to stderr.
 */
'use strict';

const { spawn, spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { Client } = require('pg');

const BACKEND_ROOT = path.resolve(__dirname, '..');
const IS_WIN = process.platform === 'win32';
const exe = (name) => (IS_WIN ? `${name}.exe` : name);

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2).replace(/-([a-z])/g, (_, character) => character.toUpperCase());
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) args[key] = true;
    else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

function log(message) {
  process.stderr.write(`[provision] ${message}\n`);
}

function fail(message, details = {}) {
  process.stdout.write(`${JSON.stringify({ ok: false, error: message, ...details })}\n`);
  process.exit(1);
}

function result(payload) {
  process.stdout.write(`${JSON.stringify({ ok: true, ...payload })}\n`);
}

function run(file, args, options = {}) {
  const {
    cwd = BACKEND_ROOT,
    env = process.env,
    timeout = 120000,
    capture = true,
    prefix = '[provision]',
  } = options;

  return new Promise((resolve, reject) => {
    const child = spawn(file, args, {
      cwd,
      env,
      windowsHide: true,
      stdio: ['ignore', capture ? 'pipe' : 'ignore', capture ? 'pipe' : 'ignore'],
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      try { child.kill(); } catch { /* already gone */ }
      reject(new Error(`Timed out running ${path.basename(file)} after ${timeout}ms`));
    }, timeout);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
      if (capture) process.stderr.write(`${prefix} ${chunk.toString()}`);
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      if (capture) process.stderr.write(`${prefix} ${chunk.toString()}`);
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`${path.basename(file)} exited with code ${code}\n${stderr.slice(-2000)}`));
    });
  });
}

function runIgnored(file, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(file, args, {
      cwd: options.cwd || BACKEND_ROOT,
      env: options.env || process.env,
      windowsHide: true,
      stdio: 'ignore',
    });
    const timer = setTimeout(() => {
      try { child.kill(); } catch { /* already gone */ }
      reject(new Error(`Timed out starting ${path.basename(file)}`));
    }, options.timeout || 30000);
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`${path.basename(file)} exited with code ${code}`));
    });
  });
}

async function isPortReady(port, { user, timeoutMs = 30000 } = {}) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const client = new Client({
      host: '127.0.0.1',
      port,
      user,
      password: process.env.SUBMIT_DB_PASSWORD,
      database: 'postgres',
      connectionTimeoutMillis: 1000,
    });
    try {
      await client.connect();
      await client.query('SELECT 1');
      await client.end();
      return true;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 400));
    } finally {
      await client.end().catch(() => {});
    }
  }
  return false;
}

async function findFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

function isPortInUse(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: '127.0.0.1' });
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('error', () => resolve(false));
  });
}

function isOurCluster(dataDir, port) {
  const pidFile = path.join(dataDir, 'postmaster.pid');
  if (!fs.existsSync(pidFile)) return false;
  try {
    const lines = fs.readFileSync(pidFile, 'utf8').split(/\r?\n/);
    const pid = Number(lines[0]);
    const actualPort = Number(lines[3]);
    if (!Number.isFinite(pid) || actualPort !== port) return false;
    try {
      process.kill(pid, 0);
      return true;
    } catch (error) {
      // EPERM means the process exists but is not ours to signal.
      return error.code === 'EPERM';
    }
  } catch {
    return false;
  }
}

function quoteIdentifier(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

async function ensureEmbeddedCluster({ binDir, dataDir, port, database, user, logFile }) {
  const initdb = path.join(binDir, exe('initdb'));
  const pgCtl = path.join(binDir, exe('pg_ctl'));
  const postgres = path.join(binDir, exe('postgres'));

  for (const binary of [initdb, pgCtl, postgres]) {
    if (!fs.existsSync(binary)) {
      throw new Error(`PostgreSQL binary not found: ${binary}. Point --binDir at the bundled pgsql/bin directory.`);
    }
  }

  const marker = path.join(dataDir, 'PG_VERSION');
  const password = process.env.SUBMIT_DB_PASSWORD;
  if (!password) throw new Error('SUBMIT_DB_PASSWORD is required for embedded provisioning.');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    log(`Initializing PostgreSQL cluster in ${dataDir} (this can take a few seconds)…`);
    const pwFile = path.join(os.tmpdir(), `submit-initdb-${process.pid}.txt`);
    fs.writeFileSync(pwFile, `${password}\n`, { mode: 0o600 });
    try {
      await run(initdb, [
        '-D', dataDir,
        '-U', user,
        '--auth=scram-sha-256',
        `--pwfile=${pwFile}`,
        '--encoding=UTF8',
      ], { timeout: 180000, prefix: '[initdb]' });
    } finally {
      fs.rmSync(pwFile, { force: true });
    }
    log('PostgreSQL cluster initialized.');
  } else if (!fs.existsSync(marker)) {
    throw new Error(`Data directory exists but is not a PostgreSQL cluster: ${dataDir}`);
  }

  if (isOurCluster(dataDir, port) && await isPortReady(port, { user, timeoutMs: 1500 })) {
    log(`PostgreSQL already running on port ${port}.`);
  } else {
    if (await isPortInUse(port)) {
      throw new Error(`Port ${port} is already in use by another process. Stop that process or choose another port.`);
    }
    log(`Starting PostgreSQL on port ${port}…`);
    await runIgnored(pgCtl, [
      '-D', dataDir,
      '-l', logFile,
      '-o', `-p ${port}`,
      'start',
    ], { timeout: 30000 });
    const ready = await isPortReady(port, { user, timeoutMs: 30000 });
    if (!ready) {
      const tail = fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8').slice(-3000) : '';
      throw new Error(`PostgreSQL did not become ready on port ${port}.\n${tail}`);
    }
    log('PostgreSQL is ready.');
  }

  return { host: '127.0.0.1', port, database, user };
}

async function ensureDatabase({ host, port, database, user, adminUrl }) {
  const password = process.env.SUBMIT_DB_PASSWORD;
  const adminClient = new Client(adminUrl ? { connectionString: adminUrl } : {
    host, port, user, password, database: 'postgres',
    connectionTimeoutMillis: 5000,
  });
  await adminClient.connect();
  try {
    const { rowCount } = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [database]);
    if (rowCount === 0) {
      log(`Creating database ${database}…`);
      await adminClient.query(`CREATE DATABASE ${quoteIdentifier(database)}`);
    }
  } finally {
    await adminClient.end().catch(() => {});
  }

  const appClient = new Client({
    host, port, user, password, database, connectionTimeoutMillis: 5000,
  });
  await appClient.connect();
  await appClient.end();
}

async function runStep(name, script, databaseUrl) {
  log(`Running ${name}…`);
  try {
    await run(process.execPath, [path.join(__dirname, script)], {
      env: { ...process.env, DATABASE_URL: databaseUrl, NODE_ENV: process.env.NODE_ENV || 'production' },
      timeout: 300000,
      prefix: `[${name}]`,
    });
  } catch (error) {
    throw new Error(`${name} failed: ${error.message}`);
  }
}

async function provisionEmbedded(args) {
  const binDir = path.resolve(args.binDir);
  const dataDir = path.resolve(args.dataDir);
  const logFile = path.resolve(args.logFile || path.join(path.dirname(dataDir), 'postgresql.log'));
  const database = args.database || 'submit_international_db';
  const user = args.user || 'submit';
  const preferredPort = Number(args.port || 0) || await findFreePort();
  const password = process.env.SUBMIT_DB_PASSWORD;
  if (!password) throw new Error('SUBMIT_DB_PASSWORD is required for embedded provisioning.');

  fs.mkdirSync(path.dirname(logFile), { recursive: true });
  let port = preferredPort;
  if (!(await isOurCluster(dataDir, port)) && await isPortInUse(port)) {
    const alternate = await findFreePort();
    log(`Preferred port ${port} is unavailable; using ${alternate}.`);
    port = alternate;
  }
  await ensureEmbeddedCluster({ binDir, dataDir, port, database, user, logFile });

  await ensureDatabase({ host: '127.0.0.1', port, database, user, adminUrl: args.adminUrl });
  const databaseUrl = `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@127.0.0.1:${port}/${encodeURIComponent(database)}`;

  await runStep('database migrations', 'migrate.js', databaseUrl);
  await runStep('compliance profile sync', 'sync-africa-compliance-profiles.js', databaseUrl);

  return { mode: 'embedded', host: '127.0.0.1', port, database, user, logFile };
}

async function provisionExternal(args) {
  let databaseUrl = args.databaseUrl;
  if (!databaseUrl) {
    if (!args.host || !args.database || !args.user) {
      throw new Error('External mode requires --database-url or --host, --database and --user.');
    }
    const password = process.env.SUBMIT_DB_PASSWORD || '';
    databaseUrl = `postgresql://${encodeURIComponent(args.user)}:${encodeURIComponent(password)}@${args.host}:${args.port || 5432}/${encodeURIComponent(args.database)}`;
  }

  const probe = new Client({ connectionString: databaseUrl, connectionTimeoutMillis: 5000 });
  await probe.connect();
  const { rows } = await probe.query('SELECT current_database() AS database, current_user AS user');
  await probe.end();

  if (args.createMissing && args.adminUrl) {
    const admin = new Client({ connectionString: args.adminUrl, connectionTimeoutMillis: 5000 });
    await admin.connect();
    try {
      const target = new URL(databaseUrl);
      const database = decodeURIComponent(target.pathname.replace(/^\//, '') || 'postgres');
      const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [database]);
      if (rowCount === 0) {
        await admin.query(`CREATE DATABASE ${quoteIdentifier(database)}`);
      }
    } finally {
      await admin.end().catch(() => {});
    }
  }

  const url = new URL(databaseUrl);
  await runStep('database migrations', 'migrate.js', databaseUrl);
  await runStep('compliance profile sync', 'sync-africa-compliance-profiles.js', databaseUrl);

  return {
    mode: 'external',
    host: url.hostname,
    port: Number(url.port || 5432),
    database: decodeURIComponent(url.pathname.replace(/^\//, '') || 'postgres'),
    user: decodeURIComponent(url.username),
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const mode = args.mode || 'embedded';
  if (mode !== 'embedded' && mode !== 'external') {
    throw new Error(`Unknown mode: ${mode}`);
  }
  const payload = mode === 'embedded'
    ? await provisionEmbedded(args)
    : await provisionExternal(args);
  result(payload);
}

main().catch((error) => {
  fail(error.message);
});