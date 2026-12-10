// Downloads an Emma-i model from Hugging Face into userData/models while setup and the app run.
// Resumes interrupted downloads (HTTP Range), verifies SHA-256 before the file is used, and
// reports progress. Only https://huggingface.co URLs from the built-in catalogue are fetched.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');
const catalog = require('./modelCatalog.cjs');

let active = null; // { id, controller, progress }
const listeners = new Set();

function modelsDir() {
  const dir = path.join(app.getPath('userData'), 'models');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function finalPath(model) { return path.join(modelsDir(), model.file); }
function partPath(model) { return `${finalPath(model)}.part`; }
function verifiedMarker(model) { return `${finalPath(model)}.verified`; }

// A downloaded model is usable only after its hash was checked; the marker records that so
// later launches do not re-hash gigabytes.
function isInstalled(model) {
  try {
    const marker = fs.readFileSync(verifiedMarker(model), 'utf8').trim();
    return marker === model.sha256 && fs.statSync(finalPath(model)).size === model.size;
  } catch {
    return false;
  }
}

function emit(progress) {
  if (active) active.progress = progress;
  for (const fn of listeners) {
    try { fn(progress); } catch { /* listener gone */ }
  }
}

function onProgress(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function hashFile(file, onBytes) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(file, { highWaterMark: 4 * 1024 * 1024 });
    stream.on('data', (chunk) => { hash.update(chunk); onBytes?.(chunk.length); });
    stream.on('error', reject);
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

async function download(id) {
  const model = catalog.byId(id);
  if (!model || model.bundled) throw new Error(`Unknown downloadable model: ${id}`);
  if (isInstalled(model)) {
    emit({ id, phase: 'done', received: model.size, total: model.size, percent: 100 });
    return { id, path: finalPath(model) };
  }
  if (active) {
    if (active.id === id) return active.promise;
    throw new Error(`Another model (${active.id}) is downloading.`);
  }
  const controller = new AbortController();
  active = { id, controller, progress: null };
  active.promise = (async () => {
    const url = `https://huggingface.co/${model.repo}/resolve/main/${encodeURIComponent(model.file)}`;
    const part = partPath(model);
    let received = 0;
    try { received = fs.statSync(part).size; } catch { /* fresh download */ }
    if (received > model.size) { fs.rmSync(part, { force: true }); received = 0; }

    if (received < model.size) {
      const headers = { 'User-Agent': 'SubMIT-Desktop' };
      if (received > 0) headers.Range = `bytes=${received}-`;
      const response = await fetch(url, { headers, redirect: 'follow', signal: controller.signal });
      if (response.status === 200 && received > 0) { received = 0; } // server ignored Range
      else if (!response.ok && response.status !== 206) throw new Error(`Hugging Face returned HTTP ${response.status}`);
      const out = fs.createWriteStream(part, { flags: received > 0 ? 'a' : 'w' });
      const started = Date.now();
      const startBytes = received;
      let lastEmit = 0;
      try {
        for await (const chunk of response.body) {
          if (!out.write(chunk)) await new Promise((r) => out.once('drain', r));
          received += chunk.length;
          const now = Date.now();
          if (now - lastEmit > 400) {
            lastEmit = now;
            const rate = (received - startBytes) / Math.max(1, (now - started) / 1000);
            emit({ id, phase: 'downloading', received, total: model.size, percent: (received / model.size) * 100, bytesPerSecond: rate, etaSeconds: rate > 0 ? (model.size - received) / rate : null });
          }
        }
      } finally {
        await new Promise((r) => out.end(r));
      }
    }

    if (fs.statSync(part).size !== model.size) throw new Error('The download ended early. It will resume from where it stopped.');
    let hashed = 0;
    let lastEmit = 0;
    emit({ id, phase: 'verifying', received: 0, total: model.size, percent: 0 });
    const digest = await hashFile(part, (n) => {
      hashed += n;
      if (Date.now() - lastEmit > 400) { lastEmit = Date.now(); emit({ id, phase: 'verifying', received: hashed, total: model.size, percent: (hashed / model.size) * 100 }); }
    });
    if (digest !== model.sha256) {
      fs.rmSync(part, { force: true });
      throw new Error('The downloaded file failed its SHA-256 check and was deleted. Please retry.');
    }
    fs.renameSync(part, finalPath(model));
    fs.writeFileSync(verifiedMarker(model), model.sha256);
    emit({ id, phase: 'done', received: model.size, total: model.size, percent: 100 });
    return { id, path: finalPath(model) };
  })();
  try {
    return await active.promise;
  } catch (error) {
    const cancelled = controller.signal.aborted;
    emit({ id, phase: cancelled ? 'cancelled' : 'error', error: cancelled ? 'Download paused.' : error.message });
    throw error;
  } finally {
    active = null;
  }
}

function cancel() {
  if (active) active.controller.abort();
}

function status() {
  return active ? { downloading: true, id: active.id, progress: active.progress } : { downloading: false };
}

module.exports = { download, cancel, status, onProgress, isInstalled, finalPath, modelsDir };
