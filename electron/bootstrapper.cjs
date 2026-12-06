const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');

function backendRoot() {
  if (process.env.SUBMIT_BACKEND_ROOT) return path.resolve(process.env.SUBMIT_BACKEND_ROOT);
  return app.isPackaged
    ? path.join(process.resourcesPath, 'submit-international-backend')
    : path.join(app.getAppPath(), 'submit-international-backend');
}

const { Client } = require(path.join(backendRoot(), 'node_modules', 'pg'));
const secrets = require('./secrets.cjs');

let cachedRuntime = null;

function bundledBinDir() {
  if (process.env.SUBMIT_PG_BIN) return path.resolve(process.env.SUBMIT_PG_BIN);
  const base = app.isPackaged
    ? path.join(process.resourcesPath, 'postgresql')
    : path.join(app.getAppPath(), 'resources', 'postgresql');
  return path.join(base, 'pgsql', 'bin');
}

function dataDir() {
  return path.join(app.getPath('userData'), 'pg', 'data');
}

function logFile() {
  return path.join(app.getPath('userData'), 'logs', 'postgresql.log');
}

function buildDatabaseUrl(state) {
  const password = encodeURIComponent(state.dbPassword);
  const user = encodeURIComponent(state.user);
  return `postgresql://${user}:${password}@127.0.0.1:${state.port}/${encodeURIComponent(state.database)}`;
}

async function verify(state) {
  if (!state?.dbPassword) return false;
  const client = new Client({
    host: '127.0.0.1',
    port: Number(state.port),
    user: state.user,
    password: state.dbPassword,
    database: state.database,
    connectionTimeoutMillis: 2000,
  });
  try {
    await client.connect();
    await client.query('SELECT 1');
    return true;
  } catch {
    return false;
  } finally {
    await client.end().catch(() => {});
  }
}

function runProvisioner(args, extraEnv, onProgress) {
  return new Promise((resolve) => {
    const script = path.join(backendRoot(), 'scripts', 'provision-postgres.cjs');
    if (!fs.existsSync(script)) {
      resolve({ ok: false, error: `Provisioning script not found: ${script}` });
      return;
    }

    const child = spawn(process.execPath, [script, ...args], {
      cwd: backendRoot(),
      env: {
        ...process.env,
        ELECTRON_RUN_AS_NODE: '1',
        ...extraEnv,
      },
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    let lastProgress = 0;
    const timer = setTimeout(() => {
      try { child.kill(); } catch { /* already gone */ }
    }, 15 * 60 * 1000);

    child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
    child.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      stderr += text;
      const now = Date.now();
      if (onProgress && now - lastProgress > 500) {
        lastProgress = now;
        const lines = text.trim().split(/\r?\n/).filter(Boolean);
        if (lines.length) onProgress({ message: lines[lines.length - 1], mode: 'provision' });
      }
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ ok: false, error: error.message, log: stderr });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      const lines = stdout.trim().split(/\r?\n/).filter(Boolean);
      let payload = null;
      if (lines.length) {
        try { payload = JSON.parse(lines[lines.length - 1]); } catch { payload = null; }
      }
      if (code === 0 && payload?.ok) {
        resolve({ ok: true, ...payload });
      } else {
        resolve({
          ok: false,
          error: payload?.error || `Provisioning exited with code ${code}`,
          log: stderr.slice(-8000),
        });
      }
    });
  });
}

async function provision({ onProgress } = {}) {
  const stored = secrets.load();
  if (stored?.ready && await verify(stored)) {
    cachedRuntime = { ...stored, databaseUrl: buildDatabaseUrl(stored) };
    return cachedRuntime;
  }
  if (cachedRuntime && await verify(cachedRuntime)) return cachedRuntime;

  const state = secrets.ensureSecrets();
  const mode = process.env.SUBMIT_DB_MODE || state.mode || 'embedded';

  if (mode === 'external') {
    if (!process.env.DATABASE_URL) {
      throw new Error('External database mode requires DATABASE_URL to be configured.');
    }
    onProgress?.({ message: 'Verifying the external database…', mode: 'external' });
    const external = await runProvisioner(
      ['--mode', 'external', '--database-url', process.env.DATABASE_URL],
      {},
      onProgress
    );
    if (!external.ok) throw new Error(external.error);
    const runtime = {
      ...state,
      mode: 'external',
      ready: true,
      databaseUrl: process.env.DATABASE_URL,
    };
    cachedRuntime = runtime;
    return runtime;
  }

  onProgress?.({ message: 'Preparing the local database…', mode: 'embedded' });
  const provisioned = await runProvisioner([
    '--mode', 'embedded',
    '--binDir', bundledBinDir(),
    '--dataDir', dataDir(),
    '--port', String(state.port || 55432),
    '--database', state.database,
    '--user', state.user,
  ], { SUBMIT_DB_PASSWORD: state.dbPassword }, onProgress);

  if (!provisioned.ok) {
    throw new Error(provisioned.error + (provisioned.log ? `\n\n${provisioned.log}` : ''));
  }

  const next = {
    ...state,
    mode: 'embedded',
    port: provisioned.port,
    dataDir: dataDir(),
    database: provisioned.database,
    user: provisioned.user,
    ready: true,
  };
  secrets.save(next);
  cachedRuntime = { ...next, databaseUrl: buildDatabaseUrl(next) };
  onProgress?.({ message: 'Local database is ready.', mode: 'embedded' });
  return cachedRuntime;
}

async function ensureProvisioned(options = {}) {
  return provision(options);
}

module.exports = { ensureProvisioned, provision, verify, backendRoot, bundledBinDir, dataDir, buildDatabaseUrl };