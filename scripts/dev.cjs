const { spawn } = require('node:child_process');
const http = require('node:http');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const backendDir = path.join(root, 'submit-international-backend');
const frontendDir = path.join(root, 'submit-international-frontend');
const backend = spawn(process.execPath, ['src/server.js'], {
  cwd: backendDir,
  stdio: 'inherit',
});

let frontend;
let stopping = false;

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;

  for (const child of [frontend, backend]) {
    if (child && child.exitCode === null && !child.killed) child.kill();
  }
}

function checkDashboardEndpoint() {
  return new Promise((resolve, reject) => {
    const request = http.get(
      { hostname: '127.0.0.1', port: 5000, path: '/api/compliance/dashboard' },
      (response) => {
        response.resume();
        resolve(response.statusCode);
      }
    );

    request.setTimeout(1000, () => request.destroy(new Error('request timed out')));
    request.on('error', reject);
  });
}

async function waitForBackend() {
  const deadline = Date.now() + 15000;
  let lastError;

  while (Date.now() < deadline) {
    if (backend.exitCode !== null) {
      throw new Error(`Backend exited before becoming ready (code ${backend.exitCode}).`);
    }

    try {
      const status = await checkDashboardEndpoint();
      if (status >= 200 && status < 500) return;
      lastError = new Error(`Dashboard endpoint returned HTTP ${status}.`);
    } catch (error) {
      lastError = error;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`Backend did not become ready within 15 seconds: ${lastError?.message || 'no response'}`);
}

backend.on('error', (error) => {
  console.error(`[dev] Unable to start backend: ${error.message}`);
  stop(1);
});

backend.on('exit', (code) => {
  if (!stopping) {
    console.error(`[dev] Backend exited${code === null ? '' : ` with code ${code}`}.`);
    stop(code || 1);
  }
});

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

async function start() {
  console.log('[dev] Waiting for the backend dashboard endpoint...');
  await waitForBackend();
  console.log('[dev] Backend is ready; starting Vite.');

  frontend = spawn(
    process.execPath,
    [path.join(frontendDir, 'node_modules', 'vite', 'bin', 'vite.js'), '--host', '127.0.0.1'],
    { cwd: frontendDir, stdio: 'inherit' }
  );

  frontend.on('error', (error) => {
    console.error(`[dev] Unable to start frontend: ${error.message}`);
    stop(1);
  });

  frontend.on('exit', (code) => {
    if (!stopping) stop(code || 1);
  });
}

start().catch((error) => {
  console.error(`[dev] ${error.message}`);
  stop(1);
});
