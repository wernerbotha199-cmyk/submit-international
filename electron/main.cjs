const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { ensureDatabase } = require('./bootstrapper.cjs');
const secrets = require('./secrets.cjs');
const localAi = require('./localAi.cjs');
const catalog = require('./modelCatalog.cjs');
const downloader = require('./modelDownloader.cjs');
const fs = require('node:fs');
const { spawn, execFile } = require('node:child_process');
const { promisify } = require('node:util');
const net = require('node:net');
const path = require('node:path');

const execFileAsync = promisify(execFile);
const API_HOST = '127.0.0.1';
const PREFERRED_PORT = 5100;
const DEFAULT_ZOOM = 0.75;
let API_PORT = PREFERRED_PORT;
let API_URL = `http://${API_HOST}:${API_PORT}`;
let win;
let backendProcess;
let backendStarting;
let quitting = false;
let backendRestarts = [];

function send(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}
localAi.onStatus((status) => send('ai:status', status));
downloader.onProgress((progress) => send('ai:progress', progress));

function createWindow() {
  win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1050,
    minHeight: 700,
    show: false,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'SubMIT International',
    backgroundColor: '#182f58',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.once('ready-to-show', () => win.show());
  // SubMIT looks best at 75% (user preference); Ctrl +/- still changes it for the session.
  win.webContents.on('did-finish-load', () => win.webContents.setZoomFactor(DEFAULT_ZOOM));
  // Links that open a new window (provider key pages, help) go to the user's browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  win.setMenuBarVisibility(false);
  if (setupComplete()) {
    win.loadFile(path.join(__dirname, 'splash.html'));
    startBackend()
      .then(() => win && !win.isDestroyed() && win.loadURL(`${API_URL}/`))
      .catch((error) => {
        console.error('[SubMIT] start failed, reopening setup:', error);
        win.loadFile(path.join(__dirname, 'setup.html'));
      });
  } else {
    win.loadFile(path.join(__dirname, 'setup.html'));
  }
}

// First-run setup is complete once the database was provisioned and the app launched once.
function setupComplete() {
  try {
    if (secrets.load()?.setupComplete) return true;
  } catch { /* fall through */ }
  // An existing database means setup already ran (for example after secrets were reset).
  return fs.existsSync(path.join(app.getPath('userData'), 'submit.sqlite'));
}

function portFree(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => server.close(() => resolve(true)));
    server.listen(port, API_HOST);
  });
}

// Use 5100 when it is free; otherwise the next free port, so another program (or a backend
// left over from a crash) cannot block startup.
async function choosePort() {
  for (let port = PREFERRED_PORT; port < PREFERRED_PORT + 40; port += 1) {
    if (await portFree(port)) return port;
  }
  throw new Error(`No free local port between ${PREFERRED_PORT} and ${PREFERRED_PORT + 39}.`);
}

// Variables in the user's own Windows environment must not change how the packaged app
// behaves (an OPENROUTER_API_KEY there once made the AI work only on the developer's PC).
function cleanEnvironment() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^(OPENROUTER|OPENAI|GEMINI|GOOGLE_API|GROQ|NVIDIA|AI_SETTINGS|LOCAL_AI_|LLAMA_ARG_|DATABASE_|JWT_|NODE_OPTIONS$|PORT$|HOST$|FRONTEND_|DOCUMENT_STORAGE|SUPERADMIN_|SMTP_|WHATSAPP_)/i.test(key)) delete env[key];
  }
  return env;
}

function markSetupComplete() {
  const state = secrets.ensureSecrets();
  secrets.save({ ...state, setupComplete: true });
}

function backendRoot() {
  // Child processes cannot use a virtual ASAR path as their working directory.
  // electron-builder copies the backend and its production dependencies into resources as real files.
  return app.isPackaged
    ? path.join(process.resourcesPath, 'submit-international-backend')
    : path.join(app.getAppPath(), 'submit-international-backend');
}

function frontendDistRoot() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'submit-international-frontend', 'dist')
    : path.join(app.getAppPath(), 'submit-international-frontend', 'dist');
}

function backendEntry() {
  return path.join(backendRoot(), 'src', 'server.js');
}

async function waitForBackend(child, isListening, getOutput, timeoutMs = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`The local application service stopped during startup (exit code ${child.exitCode ?? child.signalCode}).\n\nBackend output:\n${getOutput() || '(no output captured)'}\n\nThis diagnostic helps distinguish a missing runtime/dependency from a port conflict.`);
    }
    if (isListening()) {
      try {
        const response = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(1200) });
        if (response.ok) return;
      } catch {
        // The owned backend process has announced that it is listening; wait for HTTP readiness.
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 350));
  }
  throw new Error(`The local application service did not become ready on port ${API_PORT} within 20 seconds.`);
}

async function startBackend() {
  if (backendStarting) return backendStarting;
  backendStarting = (async () => {
    if (backendProcess) {
          try {
            const response = await fetch(`${API_URL}/health`, { signal: AbortSignal.timeout(1000) });
            if (response.ok) return { url: API_URL };
          } catch {
            backendProcess = null;
          }
        }

        const runtime = await ensureDatabase({
                  onProgress: (event) => {
                    if (win && !win.isDestroyed()) win.webContents.send('setup:provision-progress', event);
                  },
                });

                const entry = backendEntry();
        if (!fs.existsSync(entry)) {
          throw new Error(`Backend entry point was not packaged correctly: ${entry}`);
        }
        const frontendDist = frontendDistRoot();
        const frontendEntry = path.join(frontendDist, 'index.html');
        if (!fs.existsSync(frontendEntry)) {
          throw new Error(`Frontend build was not found: ${frontendEntry}. Run npm run build:frontend before launching the desktop app.`);
        }

        let backendListening = false;
        let backendOutput = '';
        const appendOutput = (chunk) => { backendOutput = (backendOutput + chunk.toString()).slice(-12000); };
        // Start the built-in AI alongside the backend; the app opens without waiting for the
        // model to load, and Emma-i answers as soon as it is ready.
        const ai = await localAi.prepare();
        if (!['ready', 'starting', 'restarting'].includes(localAi.status().status)) {
          localAi.start().then((s) => console.log('[SubMIT AI]', s.status, s.model, s.backend || '', s.error || ''));
        }
        resumePendingDownload();
        API_PORT = await choosePort();
        API_URL = `http://${API_HOST}:${API_PORT}`;
        const child = spawn(process.execPath, [entry], {
          cwd: backendRoot(),
          windowsHide: true,
          stdio: ['ignore', 'pipe', 'pipe'],
          env: {
            ...cleanEnvironment(),
            SUBMIT_APP_VERSION: app.getVersion(),
            ELECTRON_RUN_AS_NODE: '1',
            HOST: API_HOST,
            PORT: String(API_PORT),
            NODE_ENV: app.isPackaged ? 'production' : 'development',
            LOG_DIR: path.join(app.getPath('userData'), 'logs'),
            FRONTEND_DIST_DIR: frontendDist,
            DATABASE_PATH: runtime.databasePath,
                        JWT_SECRET: runtime.jwtSecret,
            LOCAL_AI_URL: ai.url,
            LOCAL_AI_KEY: ai.key,
          },
        });
    backendProcess = child;
    child.stdout.on('data', (chunk) => {
      appendOutput(chunk);
      const output = chunk.toString();
      if (output.includes('API listening at')) backendListening = true;
      console.log('[SubMIT API]', output.trim());
    });
    child.stderr.on('data', (chunk) => { appendOutput(chunk); console.error('[SubMIT API]', chunk.toString().trim()); });
    child.on('error', (error) => { appendOutput(`\\nProcess error: ${error.message}`); console.error('[SubMIT API] Failed to start:', error); });
    child.on('exit', (code) => {
      console.log('[SubMIT API] exited with code', code);
      if (backendProcess !== child) return;
      backendProcess = null;
      if (!quitting && backendListening) restartBackend(code);
    });

    await waitForBackend(child, () => backendListening, () => backendOutput);
    return { url: API_URL };
  })();

  try {
    return await backendStarting;
  } finally {
    backendStarting = null;
  }
}

// Emma-i keys (Google AI Studio by default) are entered later in Settings → AI Assistant.
ipcMain.handle('setup:open-openrouter-keys', async () => {
  await shell.openExternal('https://aistudio.google.com/apikey');
  return { opened: true };
});
ipcMain.handle('setup:open-external', async (_event, url) => {
  if (typeof url !== 'string' || !/^https:\/\//i.test(url)) return { opened: false };
  await shell.openExternal(url);
  return { opened: true };
});
ipcMain.handle('setup:launch-app', async () => {
  const result = await startBackend();
  markSetupComplete();
  return result;
});
ipcMain.handle('setup:provision-database', async () => {
  try {
    const runtime = await ensureDatabase({
      onProgress: (event) => {
        if (win && !win.isDestroyed()) win.webContents.send('setup:provision-progress', event);
      },
    });
    return { ok: true, mode: runtime.mode, databasePath: runtime.databasePath };
  } catch (error) {
    return { ok: false, error: error.message };
  }
});

// Watchdog: if the application service stops while SubMIT is open, start it again (migrating
// and checking the database first) and reload the window, at most 5 times in 10 minutes.
function restartBackend(code) {
  const now = Date.now();
  backendRestarts = backendRestarts.filter((t) => now - t < 10 * 60 * 1000);
  if (backendRestarts.length >= 5) {
    console.error('[SubMIT] application service keeps stopping; not restarting again. Last exit code', code);
    if (win && !win.isDestroyed()) win.loadFile(path.join(__dirname, 'setup.html'));
    return;
  }
  backendRestarts.push(now);
  setTimeout(() => {
    startBackend()
      .then(() => win && !win.isDestroyed() && win.loadURL(`${API_URL}/`))
      .catch((error) => console.error('[SubMIT] restart failed:', error));
  }, 1000 * backendRestarts.length);
}

// Emma-i model management for the setup wizard and Settings. Only catalogue ids are accepted.
function modelList() {
  const recommended = catalog.recommended();
  const active = localAi.activeModel().model;
  const pref = localAi.readPref();
  return {
    ramGb: Math.round(catalog.totalRamGb() * 10) / 10,
    recommended: recommended.id,
    active: active.id,
    pending: pref.pendingModel || null,
    failedModel: pref.failedModel || null,
    download: downloader.status(),
    ai: localAi.status(),
    models: catalog.MODELS.map((m) => ({
      id: m.id, name: m.name, summary: m.summary, quality: m.quality, speed: m.speed, size: m.size, license: m.license, minRamGb: m.minRamGb,
      bundled: Boolean(m.bundled), installed: Boolean(m.bundled) || downloader.isInstalled(m),
      fits: catalog.totalRamGb() >= m.minRamGb,
    })),
  };
}

// Download a model and switch Emma-i to it when it is verified. Runs in the main process, so
// it continues while the user moves on through setup or starts working in SubMIT; an
// interrupted download resumes on the next launch.
async function installModel(id) {
  const model = catalog.byId(id);
  if (!model) throw new Error('Unknown model.');
  if (model.bundled) {
    await saveModelPref({ pendingModel: null });
    return localAi.useModel(id);
  }
  await saveModelPref({ pendingModel: id });
  await downloader.download(id);
  await saveModelPref({ pendingModel: null });
  return localAi.useModel(id);
}
function saveModelPref(patch) {
  const file = path.join(app.getPath('userData'), 'local-ai.json');
  let pref = {};
  try { pref = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* new */ }
  fs.writeFileSync(file, JSON.stringify({ ...pref, ...patch }, null, 2));
}
function resumePendingDownload() {
  const pending = localAi.readPref().pendingModel;
  if (pending && catalog.byId(pending) && !downloader.status().downloading) {
    installModel(pending).catch((error) => console.error('[SubMIT AI] model download:', error.message));
  }
}

ipcMain.handle('ai:models', async () => modelList());
ipcMain.handle('ai:install', async (_event, id) => {
  if (!catalog.byId(id)) return { ok: false, error: 'Unknown model.' };
  installModel(id).catch((error) => console.error('[SubMIT AI] model install:', error.message));
  return { ok: true };
});
ipcMain.handle('ai:cancel', async () => { downloader.cancel(); saveModelPref({ pendingModel: null }); return { ok: true }; });
ipcMain.handle('ai:status', async () => localAi.status());
ipcMain.handle('ai:restart', async () => { await localAi.stop(); return localAi.start(); });

async function stopBackend() {
  downloader.cancel();
  await localAi.stop();
  if (!backendProcess) return;
  const child = backendProcess;
  backendProcess = null;
  if (process.platform === 'win32') {
    try {
      await execFileAsync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true });
    } catch {
      child.kill();
    }
  } else {
    child.kill('SIGTERM');
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
  app.setAppUserModelId('com.sailabs.submitinternational');
  app.whenReady().then(createWindow);
}
app.on('before-quit', (event) => {
  if (quitting) return;
  // Wait for the backend to stop so it cannot linger and hold the port or the database.
  event.preventDefault();
  quitting = true;
  stopBackend().finally(() => app.quit());
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
