// Emma-i Local: the llama.cpp server bundled with SubMIT.
// - Runs only on loopback with a per-launch random API key, so no other program or website
//   can use it.
// - Runs the best installed model: one downloaded and SHA-256 verified during setup
//   (userData/models), otherwise the starter model shipped in the installer.
// - The GPU (Vulkan) build is tried first; if it crashes or never becomes ready the CPU build
//   is used, and that choice is remembered so later launches start on CPU directly.
// - A watchdog restarts the server if it stops unexpectedly, so Emma-i stays available for
//   the whole session.
const { app } = require('electron');
const { spawn, execFile } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const catalog = require('./modelCatalog.cjs');
const downloader = require('./modelDownloader.cjs');

const HOST = '127.0.0.1';
const READY_TIMEOUT_MS = 240000; // slow laptops need time to load larger models
const MAX_RESTARTS = 5;
const RESTART_WINDOW_MS = 10 * 60 * 1000;

let child = null;
let state = { status: 'stopped', url: null, key: null, port: null, backend: null, model: null, error: null, restarts: 0 };
let starting = null;
let stopping = false;
let restartTimes = [];
const listeners = new Set();

function setState(patch) {
  state = { ...state, ...patch };
  const view = status();
  for (const fn of listeners) { try { fn(view); } catch { /* gone */ } }
}
function onStatus(fn) { listeners.add(fn); return () => listeners.delete(fn); }

function root() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'local-ai')
    : path.join(app.getAppPath(), 'vendor', 'local-ai');
}

function prefFile() { return path.join(app.getPath('userData'), 'local-ai.json'); }
function readPref() {
  try { return JSON.parse(fs.readFileSync(prefFile(), 'utf8')); } catch { return {}; }
}
function writePref(patch) {
  try { fs.writeFileSync(prefFile(), JSON.stringify({ ...readPref(), ...patch }, null, 2)); } catch { /* not fatal */ }
}

function logFile() {
  const dir = path.join(app.getPath('userData'), 'logs');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, 'local-ai.log');
}

function freePort(start) {
  const tryPort = (port) => new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => server.close(() => resolve(true)));
    server.listen(port, HOST);
  });
  return (async () => {
    for (let port = start; port < start + 50; port += 1) if (await tryPort(port)) return port;
    throw new Error('No free local port for the built-in AI.');
  })();
}

// The URL and key the backend needs. They stay fixed for the whole session (also across model
// switches and watchdog restarts) so the backend never needs to be restarted for the AI.
async function prepare() {
  if (state.url) return state;
  const port = await freePort(5180);
  setState({ url: `http://${HOST}:${port}/v1`, key: crypto.randomBytes(24).toString('hex'), port });
  return state;
}

function bundledPath(model) { return path.join(root(), 'models', model.file); }

// The model to run: the chosen downloaded model if it is installed and verified, else the
// starter model from the installer.
function activeModel() {
  const pref = readPref();
  const chosen = catalog.byId(pref.model);
  if (chosen && !chosen.bundled && downloader.isInstalled(chosen)) {
    return { model: chosen, file: downloader.finalPath(chosen) };
  }
  const bundled = catalog.byId(catalog.BUNDLED_ID);
  return { model: bundled, file: bundledPath(bundled) };
}

function candidates() {
  const base = root();
  const order = readPref().backend === 'cpu' ? ['cpu'] : ['vulkan', 'cpu'];
  return order
    .map((name) => ({ name, exe: path.join(base, name, 'llama-server.exe') }))
    .filter((c) => fs.existsSync(c.exe));
}

async function waitReady(proc) {
  const started = Date.now();
  const health = state.url.replace(/\/v1$/, '/health');
  while (Date.now() - started < READY_TIMEOUT_MS) {
    if (proc.exitCode !== null || proc.signalCode !== null) return false;
    try {
      const res = await fetch(health, { signal: AbortSignal.timeout(2000) });
      if (res.ok) return true;
    } catch { /* still loading */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

function launch(candidate, active) {
  const threads = Math.max(1, Math.min(8, os.cpus().length - 1));
  // Keep memory in check on small PCs: the KV cache grows with the context size.
  const context = catalog.totalRamGb() < 6 ? Math.min(active.model.context, 2048) : active.model.context;
  const args = [
    '-m', active.file,
    '--host', HOST,
    '--port', String(state.port),
    '--api-key', state.key,
    '--alias', active.model.id,
    '-c', String(context),
    '--parallel', '1',
    '-t', String(threads),
    '--jinja',
    '--no-webui',
  ];
  if (active.model.thinking) args.push('--reasoning', 'off');
  if (candidate.name === 'vulkan') args.push('-ngl', '99');
  const log = fs.createWriteStream(logFile(), { flags: 'a' });
  log.write(`\n[${new Date().toISOString()}] starting ${candidate.name} with ${active.model.id}: ${candidate.exe}\n`);
  const proc = spawn(candidate.exe, args, { cwd: path.dirname(candidate.exe), windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  proc.stdout.pipe(log, { end: false });
  proc.stderr.pipe(log, { end: false });
  proc.on('exit', (code) => {
    log.write(`[${new Date().toISOString()}] ${candidate.name} exited with ${code}\n`);
    if (child !== proc) return;
    child = null;
    const wasReady = state.status === 'ready';
    setState({ status: 'stopped' });
    if (wasReady && !stopping) scheduleRestart(code);
  });
  return proc;
}

// Watchdog: restart after an unexpected exit, with a limit so a broken install cannot loop.
function scheduleRestart(code) {
  const now = Date.now();
  restartTimes = restartTimes.filter((t) => now - t < RESTART_WINDOW_MS);
  if (restartTimes.length >= MAX_RESTARTS) {
    setState({ status: 'failed', error: `The built-in AI stopped ${MAX_RESTARTS} times in 10 minutes (last exit code ${code}). See ${logFile()}` });
    return;
  }
  restartTimes.push(now);
  setState({ status: 'restarting', restarts: state.restarts + 1 });
  setTimeout(() => { if (!stopping) start().catch(() => {}); }, 1500 * restartTimes.length);
}

async function start() {
  if (starting) return starting;
  stopping = false;
  starting = (async () => {
    await prepare();
    const active = activeModel();
    if (!fs.existsSync(active.file)) {
      setState({ status: 'missing', error: `AI model not found: ${active.file}` });
      return status();
    }
    const list = candidates();
    if (!list.length) {
      setState({ status: 'missing', error: 'Built-in AI runtime (llama-server.exe) not found.' });
      return status();
    }
    for (const candidate of list) {
      setState({ status: 'starting', backend: candidate.name, model: active.model.id, modelName: active.model.name, error: null });
      const proc = launch(candidate, active);
      child = proc;
      if (await waitReady(proc)) {
        setState({ status: 'ready', readyAt: new Date().toISOString() });
        writePref({ backend: candidate.name, verifiedAt: new Date().toISOString() });
        return status();
      }
      await kill(proc);
      if (candidate.name === 'vulkan') writePref({ backend: 'cpu', reason: 'GPU build failed to start', at: new Date().toISOString() });
    }
    // A downloaded model that will not load (for example too little memory) falls back to the
    // starter model so Emma-i still works.
    if (!active.model.bundled) {
      writePref({ model: catalog.BUNDLED_ID, failedModel: active.model.id, failedAt: new Date().toISOString() });
      starting = null;
      return start();
    }
    setState({ status: 'failed', error: `The built-in AI did not start. See ${logFile()}` });
    return status();
  })();
  try { return await starting; } finally { starting = null; }
}

function kill(proc) {
  return new Promise((resolve) => {
    if (!proc || proc.exitCode !== null) return resolve();
    if (process.platform === 'win32') {
      execFile('taskkill', ['/pid', String(proc.pid), '/t', '/f'], { windowsHide: true }, () => resolve());
    } else {
      proc.kill('SIGTERM');
      resolve();
    }
  });
}

async function stop() {
  stopping = true;
  const proc = child;
  child = null;
  await kill(proc);
  setState({ status: 'stopped' });
}

// Switch to another installed model without restarting SubMIT: same port and key, so the
// backend keeps working; requests made during the swap wait for the new model to load.
async function useModel(id) {
  const model = catalog.byId(id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  if (!model.bundled && !downloader.isInstalled(model)) throw new Error(`${model.name} is not downloaded yet.`);
  writePref({ model: model.id, failedModel: undefined });
  if (starting) await starting.catch(() => {});
  if (child || state.status === 'ready') {
    await stop();
    stopping = false;
  }
  return start();
}

function status() {
  const active = activeModel();
  return {
    status: state.status,
    backend: state.backend,
    model: state.model || active.model.id,
    modelName: state.modelName || active.model.name,
    error: state.error,
    restarts: state.restarts,
    readyAt: state.readyAt || null,
  };
}

module.exports = { prepare, start, stop, useModel, status, onStatus, activeModel, readPref };
