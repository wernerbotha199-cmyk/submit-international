# SubMIT International — Local SQLite Bootstrap

Status: implemented for the desktop app. Target: one Windows installer, one setup wizard, a working compliance engine with no end-user SQL or environment variables.

## Product decision

- **Default:** a local SQLite file per user at `app.getPath('userData')/submit.sqlite` (typically `%APPDATA%\SubMIT International\submit.sqlite` for the packaged app). No database server, no port, and no bundled database engine.
- **Secrets:** a 48-byte JWT secret is generated with `crypto.randomBytes(48).toString('base64url')` on first run and stored in `secrets.bin` under the same user-data directory, encrypted with Electron `safeStorage` (DPAPI on Windows). The setup wizard never asks for a secret.
- **Never require:** psql, manual `CREATE DATABASE`, manual migrations, a hand-written `DATABASE_URL`, or a generated JWT secret.
- **Single-writer:** SQLite is a file database with one writer. The app keeps it on local disk and uses WAL; the backup script uses `VACUUM INTO` while the app is running. Network shares are not supported for the live database.
- **Local-only:** the current build is a single-machine desktop deployment. A hosted multi-tenant service requires a server-side database client and tenant scoping; that is outside this release.

## Architecture

```
Electron setup window
  └─ electron/main.cjs
       ├─ ensureDatabase()  (electron/bootstrapper.cjs)
       │    ├─ secrets.ensureSecrets() -> generate/load encrypted JWT
       │    └─ spawn Electron-as-node: scripts/migrate.js
       │         └─ backend src/config/database.js
       │              ├─ open DATABASE_PATH (creates parent dir)
       │              ├─ apply pending migrations (schema_migrations)
       │              └─ print "SQLite database ready"
       └─ spawn backend with DATABASE_PATH + JWT_SECRET
            └─ GET /health verifies SQLite
```

`electron/bootstrapper.cjs` owns the first-run contract; `scripts/migrate.js` is a normal CLI so the same path can be tested from a terminal. The backend opens the file, creates it if needed, and applies every numbered migration in `migrations/` exactly once. There is no database server process to start, stop, or upgrade.

The 53-country Africa catalogue is served from the versioned JSON by default; `npm run sync:africa-compliance` can persist versioned copies for optional storage. The app labels all profiles research-only.

## Status (2026-12-07)

- **Phase 0 — first-run foundation:** implemented. Auto-generated/loaded JWT in `safeStorage` storage, idempotent SQLite migrations, setup wizard with progress and plain errors, backend startup with `DATABASE_PATH`/`JWT_SECRET`, and `/health` verification. The legacy "configure manually" copy and the non-functional `postgresql` npm dependency are gone.
- **Phase 1 — SQLite bootstrap:** implemented. `scripts/migrate.js` opens/creates the database and applies `001`, `002`, and `003`; `electron/bootstrapper.cjs` runs it under Electron's Node runtime. No external binaries or cluster provisioning.
- **Phase 2 — packaging/installer:** the x64 NSIS build script packages the backend (with `better-sqlite3` rebuilt for Electron), the built frontend, and the Electron shell; the installer welcome copy says "local SQLite database setup." Clean-VM and signed-release acceptance remain.
- **Phase 3 — hardening/operations:** backup/restore, a "rebuild local database" recovery action, logs/diagnostics, uninstall data behavior, and a clean-install matrix are still to complete. The backup script (`scripts/backup-db.sh`) already uses `VACUUM INTO` with 30-day retention.

## Phase 0 — First-run foundation

- Secret generation and encrypted storage (Electron `safeStorage`/DPAPI on Windows).
- Idempotent migrations and explicit success/failure contracts.
- Setup wizard database step with plain-English progress and errors.
- No psql, SQL, or environment variables for the normal path.
- Exit criteria: clean install runs the wizard, creates the SQLite file, applies the migrations, and starts the backend with no manual DB work.

## Phase 1 — SQLite bootstrap

- First-run `ensureDatabase()` runs `scripts/migrate.js` with `DATABASE_PATH` and the JWT secret.
- `src/config/database.js` creates the parent directory, opens SQLite, enables `journal_mode=WAL`, `foreign_keys=ON`, and `busy_timeout=5000`, and applies pending numbered migrations inside transactions.
- The migration runner records filenames in `schema_migrations`; reruns are no-ops for applied files.
- Exit criteria: a clean user-data directory produces a working database; a rerun is idempotent; a corrupt/unwritable path produces a clear setup error.

## Phase 2 — Packaging and installer

- `extraResources` includes the backend (with `scripts/`, `migrations/`, and production `node_modules`), the built frontend, and the Electron shell.
- The build runs `electron-rebuild` for `better-sqlite3` so the native module matches Electron's Node ABI; it does not download or bundle a database engine.
- Installer copy describes automatic local database setup, not manual configuration.
- Uninstall retains data by default (`deleteAppDataOnUninstall: false`); app data paths documented.
- Code signing, antivirus/SmartScreen, installer size/time, and the Windows 10/11 clean-VM matrix remain.
- Exit criteria: the installed app provisions and runs on a clean VM.

## Phase 3 — Hardening and operations

- `scripts/backup-db.sh` (`VACUUM INTO`, gzip, 30-day retention); restore by stopping the app and replacing the `.sqlite` file (and `-wal`/`-shm`).
- A "rebuild local database" recovery action with an explicit data-loss warning.
- Health checks, logs, support diagnostics, and a clear corrupt/unwritable-database error.
- Security review: `safeStorage` secrets, loopback binding, uninstall behavior, and backup encryption at rest if the backup leaves the machine.
- Full E2E: registration/onboarding, compliance catalogue, documents, and a clean-install matrix.
- Exit criteria: production runbook, backup/restore test, recovery test, and clean-install matrix.

## SQLite runtime notes

- Driver: `better-sqlite3` (synchronous, embedded).
- Migrations are SQL files with PostgreSQL-style placeholders converted by `convertSql` (`$1` -> `:p1`, `gen_random_uuid()` -> `randomblob`, `::cast` stripped, `NOW()` -> SQLite `strftime`).
- SQLite features used: WAL, foreign keys, transactions, `VACUUM INTO`.
- No PostgreSQL version guard or `pg_upgrade` path is required.

## Acceptance matrix

- Clean Windows 11 VM: no PostgreSQL, no Node, no `.env` -> installer -> setup wizard -> app ready; migrations applied; zero manual steps.
- Windows 10 VM: same.
- Existing local database: reruns reuse it and skip applied migrations.
- Interrupted first run / unwritable data directory / corrupt file: clear setup error; rerun completes after the cause is fixed.
- Uninstall: retains data by default; both retain and delete paths verified.
- Backup/restore: `backup-db.sh` produces a valid restore file while the app is running.

## Multi-tenant / cloud path

The current build is local-only. A hosted multi-tenant service needs a server-side database client, tenant scoping, and a deployment boundary; that is not implemented by this SQLite desktop release. The API's relational schema is the starting point for that migration; do not expose the local SQLite file or its port to the network.
