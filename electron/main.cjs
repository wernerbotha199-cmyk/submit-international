const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { ensureDatabase } = require('./bootstrapper.cjs');
const secrets = require('./secrets.cjs');
const fs = require('node:fs');
const os = require('node:os');
const { spawn, execFile } = require('node:child_process');
const { promisify } = require('node:util');
const path = require('node:path');

const execFileAsync = promisify(execFile);
const MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:1.5b';
const API_HOST = '127.0.0.1';
const API_PORT = 5100;
const API_URL = `http://${API_HOST}:${API_PORT}`;
let win;
let pullProcess;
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
    return Boolean(secrets.load()?.setupComplete);
  } catch {
    return false;
  }
}

function markSetupComplete() {
  const state = secrets.ensureSecrets();
  secrets.save({ ...state, setupComplete: true });
}

// Ollama: the official Windows installer installs per user into %LOCALAPPDATA%\Programs\Ollama.
// A fresh install is not on this process's PATH yet, so resolve the executable directly.
function ollamaExecutable() {
  const candidate = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'Programs', 'Ollama', 'ollama.exe');
  return fs.existsSync(candidate) ? candidate : 'ollama';
}

const OLLAMA_INSTALLER_URL = 'https://ollama.com/download/OllamaSetup.exe';

function sendSetup(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

async function waitForOllama(timeoutMs = 90000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(1500) });
      if (response.ok) return true;
    } catch { /* not up yet */ }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
}

function startOllamaService() {
  const exe = ollamaExecutable();
  const child = spawn(exe, ['serve'], { windowsHide: true, detached: true, stdio: 'ignore' });
  child.on('error', () => {});
  child.unref();
}

async function installOllama() {
  const target = path.join(os.tmpdir(), `OllamaSetup-${Date.now()}.exe`);
  sendSetup('setup:pull-progress', 'Downloading the official Ollama installer from ollama.com…');
  const response = await fetch(OLLAMA_INSTALLER_URL, { redirect: 'follow' });
  if (!response.ok || !response.body) throw new Error(`Ollama download failed (HTTP ${response.status}).`);
  const total = Number(response.headers.get('content-length')) || 0;
  const file = fs.createWriteStream(target);
  let received = 0;
  let lastReport = 0;
  for await (const chunk of response.body) {
    received += chunk.length;
    if (!file.write(chunk)) await new Promise((resolve) => file.once('drain', resolve));
    if (Date.now() - lastReport > 1000) {
      lastReport = Date.now();
      sendSetup('setup:pull-progress', total
        ? `Downloading Ollama… ${Math.round((received / total) * 100)}% (${Math.round(received / 1048576)} MB)`
        : `Downloading Ollama… ${Math.round(received / 1048576)} MB`);
    }
  }
  await new Promise((resolve, reject) => file.end((error) => (error ? reject(error) : resolve())));
  sendSetup('setup:pull-progress', 'Running the Ollama installer silently. This can take a few minutes…');
  await new Promise((resolve, reject) => {
    const child = spawn(target, ['/VERYSILENT', '/NORESTART', '/SUPPRESSMSGBOXES'], { windowsHide: true });
    child.once('error', reject);
    child.once('close', (code) => (code === 0 ? resolve() : reject(new Error(`The Ollama installer exited with code ${code}.`))));
  });
  fs.rmSync(target, { force: true });
  sendSetup('setup:pull-progress', 'Ollama installed. Starting the local Ollama service…');
  if (!(await waitForOllama(15000))) {
    startOllamaService();
    if (!(await waitForOllama())) throw new Error('Ollama installed, but its local service did not start. Start Ollama from the Start menu, then select Check again.');
  }
  sendSetup('setup:pull-progress', 'Ollama is running.');
  return ollamaStatus();
}

async function ollamaStatus() {
  try {
    const response = await fetch('http://127.0.0.1:11434/api/tags', {
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return { installed: true, running: false, models: [], model: MODEL };
    const payload = await response.json();
    const models = (payload.models || []).map((item) => item.name);
    return {
      installed: true,
      running: true,
      models,
      modelReady: models.some((name) => name === MODEL || name.startsWith(`${MODEL}:`)),
      model: MODEL,
    };
  } catch {
    try {
      if (ollamaExecutable() !== 'ollama') return { installed: true, running: false, models: [], model: MODEL };
      const { stdout } = await execFileAsync('where.exe', ['ollama'], { windowsHide: true });
      return { installed: Boolean(stdout.trim()), running: false, models: [], model: MODEL };
    } catch {
      return { installed: false, running: false, models: [], model: MODEL };
    }
  }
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
        const child = spawn(process.execPath, [entry], {
          cwd: backendRoot(),
          windowsHide: true,
          stdio: ['ignore', 'pipe', 'pipe'],
          env: {
            ...process.env,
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

ipcMain.handle('setup:status', ollamaStatus);
ipcMain.handle('setup:open-installer', async () => {
  const status = await ollamaStatus();
  if (status.installed && !status.running) {
    startOllamaService();
    if (await waitForOllama(30000)) return ollamaStatus();
  }
  if (status.running) return status;
  return installOllama();
});
ipcMain.handle('setup:open-ollama-site', async () => {
  await shell.openExternal('https://ollama.com/download/windows');
  return { opened: true };
});
ipcMain.handle('setup:pull-model', async () => {
  if (pullProcess) throw new Error('A model download is already running.');
  const status = await ollamaStatus();
  if (!status.running) throw new Error('Ollama is not running. Install or start Ollama, then retry.');

  return new Promise((resolve, reject) => {
    pullProcess = spawn(ollamaExecutable(), ['pull', MODEL], { windowsHide: true, shell: false });
    let output = '';
    pullProcess.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      output = (output + text).slice(-12000);
      if (win && !win.isDestroyed()) win.webContents.send('setup:pull-progress', text);
    });
    pullProcess.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      output = (output + text).slice(-12000);
      if (win && !win.isDestroyed()) win.webContents.send('setup:pull-progress', text);
    });
    pullProcess.once('error', (error) => {
      pullProcess = null;
      reject(new Error(`Could not run the Ollama command. Confirm Ollama is installed and available in PATH. ${error.message}`));
    });
    pullProcess.once('close', (code) => {
      pullProcess = null;
      if (code === 0) resolve({ success: true, model: MODEL });
      else reject(new Error(`Ollama model download failed or was cancelled. ${output.slice(-1000)}`));
    });
  });
});
ipcMain.handle('setup:cancel-pull', async () => {
  if (pullProcess) pullProcess.kill();
  return { cancelled: true };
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
app.on('before-quit', () => {
  if (pullProcess) pullProcess.kill();
  void stopBackend();
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
