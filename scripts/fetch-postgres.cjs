const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_VERSION = '19.0-3';
const POSTGRES_VERSION = process.env.SUBMIT_POSTGRES_VERSION || DEFAULT_VERSION;
const TARGET = path.join(ROOT, 'resources', 'postgresql', 'pgsql');
const ZIP = path.join(ROOT, 'resources', 'postgresql', 'pgsql-binaries.zip');
const EXPECTED_POSTGRES_SHA256 = {
  '19.0-3': '7e955688840cafb0a9d23a9fdb16143365df5b7c7b50fdd3e5a26a5c5aa23760',
};

function parseArgs(argv) {
  const args = { version: POSTGRES_VERSION, out: TARGET, force: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--version') args.version = argv[++i];
    else if (arg === '--out') args.out = path.resolve(ROOT, argv[++i]);
    else if (arg === '--force') args.force = true;
    else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node scripts/fetch-postgres.cjs [--version 19.0-3] [--out resources/postgresql/pgsql] [--force]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return args;
}

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function extract(zip, destination) {
  fs.rmSync(destination, { recursive: true, force: true });
  fs.mkdirSync(destination, { recursive: true });
  if (process.platform === 'win32') {
    const command = `Expand-Archive -LiteralPath '${zip.replace(/'/g, "''")}' -DestinationPath '${destination.replace(/'/g, "''")}' -Force`;
    execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', command], { stdio: 'inherit' });
    return;
  }
  execFileSync('tar', ['-xf', zip, '-C', destination], { stdio: 'inherit' });
}

function findPgsql(root, version) {
  const candidates = [path.join(root, 'pgsql'), path.join(root, `pgsql-${version}`)];
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, 'bin', 'postgres.exe'))) return candidate;
  }
  if (fs.existsSync(path.join(root, 'bin', 'postgres.exe'))) return root;
  throw new Error('The downloaded archive does not contain a PostgreSQL bin/postgres.exe layout.');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.force || !fs.existsSync(path.join(args.out, 'bin', 'postgres.exe'))) {
    fs.mkdirSync(path.dirname(ZIP), { recursive: true });
    console.log(`Downloading PostgreSQL ${args.version} Windows x64 binaries…`);
    const url = `https://get.enterprisedb.com/postgresql/postgresql-${args.version}-windows-x64-binaries.zip`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Download failed with HTTP ${response.status}: ${url}`);
    const tmpZip = `${ZIP}.part`;
    const fileStream = fs.createWriteStream(tmpZip);
    try {
      await pipeline(Readable.fromWeb(response.body), fileStream);
    } catch (error) {
      fs.rmSync(tmpZip, { force: true });
      throw error;
    }
    fs.renameSync(tmpZip, ZIP);
    console.log(`Downloaded ${ZIP} (${(fs.statSync(ZIP).size / 1024 / 1024).toFixed(1)} MB).`);

    const temp = `${args.out}.extract`;
    extract(ZIP, temp);
    const source = findPgsql(temp, args.version);
    fs.rmSync(args.out, { recursive: true, force: true });
    fs.renameSync(source, args.out);
    fs.rmSync(temp, { recursive: true, force: true });
    fs.rmSync(ZIP, { force: true });
    console.log(`Bundled PostgreSQL at ${args.out}`);
  } else {
    console.log(`Using existing PostgreSQL at ${args.out}`);
  }

  const postgres = path.join(args.out, 'bin', 'postgres.exe');
  const version = execFileSync(postgres, ['--version'], { encoding: 'utf8' }).trim();
  const digest = sha256(postgres);
  const expected = EXPECTED_POSTGRES_SHA256[args.version];
  if (expected && digest !== expected) {
    throw new Error(`PostgreSQL binary hash mismatch for ${args.version}: expected ${expected}, got ${digest}`);
  }
  console.log(`Verified: ${version}`);
  console.log(`postgres.exe sha256: ${digest}`);
}

main().catch((error) => {
  console.error(`PostgreSQL fetch failed: ${error.message}`);
  process.exit(1);
});