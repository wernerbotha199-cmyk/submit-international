const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { ensureDatabase } = require('./bootstrapper.cjs');
const secrets = require('./secrets.cjs');
const fs = require('node:fs');
const { spawn, execFile } = require('node:child_process');
const { promisify } = require('node:util');
const net = require('node:net');
const path = require('node:path');

const execFileAsync = promisify(execFile);
const API_HOST = '127.0.0.1';
const PREFERRED_PORT = 5100;
let API_PORT = PREFERRED_PORT;
let API_URL = `http://${API_HOST}:${API_PORT}`;
let win;
let backendProcess;
let backendStarting;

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
    if (/^(OPENROUTER|OPENAI|GEMINI|GOOGLE_API|GROQ|NVIDIA|AI_SETTINGS|DATABASE_|JWT_|NODE_OPTIONS$|PORT$|HOST$|FRONTEND_|DOCUMENT_STORAGE|SUPERADMIN_|SMTP_|WHATSAPP_)/i.test(key)) delete env[key];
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
      if (backendProcess === child) backendProcess = null;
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

async function stopBackend() {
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
let quitting = false;
app.on('before-quit', (event) => {
  if (quitting || !backendProcess) return;
  // Wait for the backend to stop so it cannot linger and hold the port or the database.
  event.preventDefault();
  quitting = true;
  stopBackend().finally(() => app.quit());
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
