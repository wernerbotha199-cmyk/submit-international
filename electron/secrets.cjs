const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { app, safeStorage } = require('electron');

const SECRETS_FILE = () => path.join(app.getPath('userData'), 'secrets.bin');

function encryptionAvailable() {
  return Boolean(safeStorage && safeStorage.isEncryptionAvailable && safeStorage.isEncryptionAvailable());
}

function encrypt(text) {
  return safeStorage.encryptString(text).toString('base64');
}

function decrypt(encoded) {
  return safeStorage.decryptString(Buffer.from(encoded, 'base64'));
}

function load() {
  const file = SECRETS_FILE();
  if (!fs.existsSync(file)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!raw.jwt || !raw.dbPassword) return null;
    return {
      jwtSecret: decrypt(raw.jwt),
      dbPassword: decrypt(raw.dbPassword),
      mode: raw.mode || 'embedded',
      port: Number(raw.port) || 55432,
      dataDir: raw.dataDir || null,
      database: raw.database || 'submit_international_db',
      user: raw.user || 'submit',
      ready: raw.ready === true,
    };
  } catch {
    return null;
  }
}

function save(state) {
  if (!encryptionAvailable()) {
    throw new Error('Secure storage is unavailable in this Electron build. Cannot persist database or JWT secrets.');
  }
  const payload = {
    version: 1,
    jwt: encrypt(state.jwtSecret),
    dbPassword: encrypt(state.dbPassword),
    mode: state.mode || 'embedded',
    port: state.port || 55432,
    dataDir: state.dataDir || null,
    database: state.database || 'submit_international_db',
    user: state.user || 'submit',
    ready: state.ready !== false,
  };
  fs.writeFileSync(SECRETS_FILE(), JSON.stringify(payload), { mode: 0o600 });
}

function clear() {
  fs.rmSync(SECRETS_FILE(), { force: true });
}

function ensureSecrets() {
  const existing = load();
  if (existing?.jwtSecret && existing?.dbPassword) return existing;
  const state = {
    jwtSecret: existing?.jwtSecret || crypto.randomBytes(48).toString('base64url'),
    dbPassword: existing?.dbPassword || crypto.randomBytes(36).toString('base64url'),
    mode: existing?.mode || 'embedded',
    port: existing?.port || 55432,
    dataDir: existing?.dataDir || null,
    database: existing?.database || 'submit_international_db',
    user: existing?.user || 'submit',
    ready: false,
  };
  save(state);
  return state;
}

module.exports = { load, save, clear, ensureSecrets, encryptionAvailable };