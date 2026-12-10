const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');
const secrets = require('./secrets.cjs');

function backendRoot() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'submit-international-backend')
    : path.join(app.getAppPath(), 'submit-international-backend');
}

function databasePath() {
  return path.join(app.getPath('userData'), 'submit.sqlite');
}

function runMigrations(onProgress) {
  return new Promise((resolve) => {
    const script = path.join(backendRoot(), 'scripts', 'migrate.js');
    if (!fs.existsSync(script)) {
      resolve({ ok: false, error: `Migration script not found: ${script}` });
      return;
    }

    const child = spawn(process.execPath, [script], {
      cwd: backendRoot(),
      env: {
        ...process.env,
        ELECTRON_RUN_AS_NODE: '1',
        DATABASE_PATH: databasePath(),
        JWT_SECRET: secrets.ensureSecrets().jwtSecret,
      },
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stderr = '';
    const timer = setTimeout(() => {
      try { child.kill(); } catch { /* already gone */ }
      resolve({ ok: false, error: 'Database setup timed out.' });
    }, 15 * 60 * 1000);

    child.stdout.on('data', (chunk) => {
      process.stdout.write(chunk);
      for (const line of chunk.toString().split(/\r?\n/)) {
        const match = /^\[setup\] step:(\w+) (.*)$/.exec(line.trim());
        if (match && onProgress) onProgress({ step: match[1], message: match[2], mode: 'sqlite' });
      }
    });
    child.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      stderr += text;
      const lines = text.trim().split(/\r?\n/).filter(Boolean);
      if (lines.length && onProgress) onProgress({ message: lines[lines.length - 1], mode: 'sqlite' });
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ ok: false, error: error.message, log: stderr });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve({ ok: true, databasePath: databasePath() });
      else resolve({ ok: false, error: `Database setup exited with code ${code}`, log: stderr.slice(-8000) });
    });
  });
}

async function ensureDatabase(options = {}) {
  const secret = secrets.ensureSecrets();
  const result = await runMigrations(options.onProgress);
  if (!result.ok) {
    throw new Error(result.error + (result.log ? `\n\n${result.log}` : ''));
  }
  return {
    mode: 'sqlite',
    databasePath: result.databasePath,
    jwtSecret: secret.jwtSecret,
  };
}

module.exports = { ensureDatabase, backendRoot, databasePath };