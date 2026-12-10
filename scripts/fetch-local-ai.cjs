#!/usr/bin/env node
// Downloads the built-in Emma-i Local runtime for the Windows installer:
//   vendor/local-ai/cpu/      llama.cpp llama-server (CPU build, works on every x64 PC)
//   vendor/local-ai/vulkan/   llama.cpp llama-server (Vulkan build, uses the GPU when present)
//   vendor/local-ai/models/   Reasoning-0.5b Q4_K_M GGUF (Apache-2.0, bartowski/Reasoning-0.5b-GGUF)
// Every download is verified against the SHA-256 published by GitHub / Hugging Face.
// Idempotent: skips work when vendor/local-ai/manifest.json already matches.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');

const LLAMA_RELEASE = 'b11418';
const MODEL_REPO = 'bartowski/Reasoning-0.5b-GGUF';
const MODEL_FILE = 'Reasoning-0.5b-Q4_K_M.gguf';
const BUILDS = {
  cpu: `llama-${LLAMA_RELEASE}-bin-win-cpu-x64.zip`,
  vulkan: `llama-${LLAMA_RELEASE}-bin-win-vulkan-x64.zip`,
};

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'vendor', 'local-ai');
const TMP = path.join(ROOT, 'vendor', '.download');
const MANIFEST = path.join(OUT, 'manifest.json');
const wanted = { llamaRelease: LLAMA_RELEASE, model: `${MODEL_REPO}/${MODEL_FILE}` };

async function json(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'submit-build', Accept: 'application/json' } });
  if (!res.ok) throw new Error(`GET ${url} -> HTTP ${res.status}`);
  return res.json();
}

async function download(url, dest) {
  const res = await fetch(url, { headers: { 'User-Agent': 'submit-build' }, redirect: 'follow' });
  if (!res.ok) throw new Error(`Download failed ${url} -> HTTP ${res.status}`);
  await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(dest));
}

function sha256(file) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(file, 'r');
  const buf = Buffer.alloc(8 * 1024 * 1024);
  let n;
  while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) hash.update(buf.subarray(0, n));
  fs.closeSync(fd);
  return hash.digest('hex');
}

function verify(file, expected, label) {
  const actual = sha256(file);
  if (actual !== expected) throw new Error(`${label}: SHA-256 mismatch (expected ${expected}, got ${actual})`);
  console.log(`  verified ${label} sha256 ${actual.slice(0, 16)}…`);
}

async function main() {
  if (fs.existsSync(MANIFEST)) {
    const have = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
    const complete = ['cpu', 'vulkan'].every((b) => fs.existsSync(path.join(OUT, b, 'llama-server.exe')))
      && fs.existsSync(path.join(OUT, 'models', MODEL_FILE));
    if (complete && have.llamaRelease === wanted.llamaRelease && have.model === wanted.model) {
      console.log('[local-ai] already prepared:', OUT);
      return;
    }
  }
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(TMP, { recursive: true });

  console.log(`[local-ai] llama.cpp ${LLAMA_RELEASE}`);
  const release = await json(`https://api.github.com/repos/ggml-org/llama.cpp/releases/tags/${LLAMA_RELEASE}`);
  for (const [build, asset] of Object.entries(BUILDS)) {
    const meta = release.assets.find((a) => a.name === asset);
    if (!meta) throw new Error(`Release ${LLAMA_RELEASE} has no asset ${asset}`);
    const zip = path.join(TMP, asset);
    console.log(`  downloading ${asset} (${(meta.size / 1e6).toFixed(0)} MB)`);
    await download(meta.browser_download_url, zip);
    const digest = String(meta.digest || '').replace(/^sha256:/, '');
    if (!digest) throw new Error(`GitHub did not publish a SHA-256 for ${asset}; refusing to bundle an unverified binary.`);
    verify(zip, digest, asset);
    const unpack = path.join(TMP, build);
    fs.rmSync(unpack, { recursive: true, force: true });
    fs.mkdirSync(unpack, { recursive: true });
    // Windows' own bsdtar reads zip files; a GNU tar earlier on PATH (Git Bash) does not.
    const tar = process.platform === 'win32' ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
    execFileSync(tar, ['-xf', zip, '-C', unpack], { stdio: 'inherit' });
    // Keep only the server and its DLLs; the other tools are not used by SubMIT.
    const dest = path.join(OUT, build);
    fs.mkdirSync(dest, { recursive: true });
    const files = fs.readdirSync(unpack, { recursive: true }).map(String);
    const server = files.find((f) => path.basename(f).toLowerCase() === 'llama-server.exe');
    if (!server) throw new Error(`${asset} does not contain llama-server.exe`);
    const dir = path.dirname(path.join(unpack, server));
    for (const f of fs.readdirSync(dir)) {
      if (/\.dll$/i.test(f) || f.toLowerCase() === 'llama-server.exe' || /^LICENSE/i.test(f)) {
        fs.copyFileSync(path.join(dir, f), path.join(dest, f));
      }
    }
  }

  console.log(`[local-ai] model ${MODEL_REPO}/${MODEL_FILE}`);
  const tree = await json(`https://huggingface.co/api/models/${MODEL_REPO}/tree/main`);
  const entry = tree.find((e) => e.path === MODEL_FILE);
  if (!entry?.lfs?.oid) throw new Error(`No LFS SHA-256 published for ${MODEL_FILE}`);
  fs.mkdirSync(path.join(OUT, 'models'), { recursive: true });
  const modelPath = path.join(OUT, 'models', MODEL_FILE);
  console.log(`  downloading ${MODEL_FILE} (${(entry.lfs.size / 1e6).toFixed(0)} MB)`);
  await download(`https://huggingface.co/${MODEL_REPO}/resolve/main/${MODEL_FILE}`, modelPath);
  verify(modelPath, entry.lfs.oid, MODEL_FILE);

  fs.writeFileSync(path.join(OUT, 'NOTICE.txt'), [
    'Emma-i Local bundles third-party components:',
    `- llama.cpp ${LLAMA_RELEASE} (MIT License) https://github.com/ggml-org/llama.cpp`,
    `- ${MODEL_FILE}: quantization by bartowski of KingNish/Reasoning-0.5b, derived from Qwen/Qwen2.5-0.5B-Instruct (Apache License 2.0)`,
    '  https://huggingface.co/bartowski/Reasoning-0.5b-GGUF  https://www.apache.org/licenses/LICENSE-2.0',
    '',
  ].join('\n'));
  fs.writeFileSync(MANIFEST, JSON.stringify({ ...wanted, modelFile: MODEL_FILE, modelSha256: entry.lfs.oid, preparedAt: new Date().toISOString() }, null, 2));
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('[local-ai] ready:', OUT);
}

main().catch((error) => {
  console.error('[local-ai] FAILED:', error.message);
  process.exit(1);
});
