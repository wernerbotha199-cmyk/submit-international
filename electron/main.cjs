const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { ensureDatabase } = require('./bootstrapper.cjs');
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
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'setup.html'));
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
        const fs = require('node:fs');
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
  await shell.openExternal('https://ollama.com/download/windows');
  return { opened: true };
});
ipcMain.handle('setup:pull-model', async () => {
  if (pullProcess) throw new Error('A model download is already running.');
  const status = await ollamaStatus();
  if (!status.running) throw new Error('Ollama is not running. Install or start Ollama, then retry.');

  return new Promise((resolve, reject) => {
    pullProcess = spawn('ollama', ['pull', MODEL], { windowsHide: true, shell: false });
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
ipcMain.handle('setup:launch-app', startBackend);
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

app.whenReady().then(createWindow);
app.on('before-quit', () => {
  if (pullProcess) pullProcess.kill();
  void stopBackend();
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
