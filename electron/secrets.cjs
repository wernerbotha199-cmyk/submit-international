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
    if (!raw.jwt) return null;
    return { jwtSecret: decrypt(raw.jwt), ready: raw.ready !== false, setupComplete: raw.setupComplete === true };
  } catch (error) {
    // Unreadable (corrupted, or encrypted for another Windows user). Keep the old file for
    // diagnosis instead of overwriting it silently; a new secret is created next.
    try { fs.renameSync(file, `${file}.unreadable-${Date.now()}`); } catch { /* ignore */ }
    console.error('[SubMIT] secrets.bin could not be read; a new session secret will be created. Users must sign in again and AI keys must be re-entered.', error.message);
    return null;
  }
}

function save(state) {
  if (!encryptionAvailable()) {
    throw new Error('Secure storage is unavailable in this Electron build. Cannot persist the JWT secret.');
  }
  const payload = {
    version: 2,
    jwt: encrypt(state.jwtSecret),
    ready: state.ready !== false,
    setupComplete: state.setupComplete === true,
  };
  fs.writeFileSync(SECRETS_FILE(), JSON.stringify(payload), { mode: 0o600 });
}

function clear() {
  fs.rmSync(SECRETS_FILE(), { force: true });
}

function ensureSecrets() {
  const existing = load();
  if (existing?.jwtSecret) return existing;
  const state = {
    jwtSecret: crypto.randomBytes(48).toString('base64url'),
    ready: false,
  };
  save(state);
  return state;
}

module.exports = { load, save, clear, ensureSecrets, encryptionAvailable };