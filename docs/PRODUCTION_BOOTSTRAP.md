# SubMIT International — Production Local Database Bootstrap

Status: implementation in progress. Target: one Windows installer, one setup wizard, a working
compliance engine with no end-user SQL or environment variables.

## Product decision

- **Default:** a private PostgreSQL 19 cluster bundled with the app, initialized per user under
  `%LOCALAPPDATA%\SubMIT\pg\data`, started by Electron only while SubMIT is running.
- **Optional/external:** the app can use an existing PostgreSQL server or a cloud database by
  supplying `DATABASE_URL` (or discrete parts). This is the migration path to a multi-tenant B2B
  service and to a cloud database. The same migrations and seed run against it.
- **Never require:** psql, manual `CREATE DATABASE`, manual migrations, a hand-written
  `DATABASE_URL`, or a generated JWT secret.
- **Existing PostgreSQL:** detected and offered as “use existing server”; the default remains the
  isolated bundled cluster so it cannot collide with or modify the user’s existing setup.
- **Remote/multi-tenant:** the database stays loopback-private by default. Remote clients use the
  authenticated backend API (or an explicit controlled tunnel), not a direct public PostgreSQL
  port. The external-database mode is the path to cloud and shared B2B hosting.

## Architecture

```
Electron setup wizard
  └─ electron/bootstrapper.cjs
       ├─ generate/load secrets (JWT, DB password) via safeStorage
       ├─ run scripts/provision-postgres.cjs
       │    ├─ embedded: initdb → pg_ctl start → wait ready → create app DB
       │    └─ external: verify/test DATABASE_URL (optional admin create)
       │    └─ run migrations → sync 53 country profiles
       └─ return connection settings to main.cjs
            └─ backend child process (DATABASE_URL, JWT_SECRET, production)
                 └─ /health verifies the database on every check
```

The provisioning script is a normal CLI so it can be tested from a terminal and used by the
packaged app without Electron-specific code.

Status: Phase 0 and the Electron/Phase 1 wiring are implemented. Phase 2 packaging resources are wired; clean-VM and NSIS acceptance runs are pending. Phase 3 hardening (backup/restore, version guard, recovery action, cloud E2E) is still open.

## Status (2026-12-06)

- **Phase 0 — production first-run foundation:** provisioning CLI with `embedded`/`external` modes, `safeStorage`-protected secrets, idempotent migrations and 53-profile sync, and a wizard database step with progress and plain errors. The legacy “configure manually” copy and the non-functional `postgresql` npm dependency were removed.
- **Phase 1 — bundled PostgreSQL:** `scripts/fetch-postgres.cjs` downloads and extracts the pinned EDB Windows x64 binaries; `electron/bootstrapper.cjs` provisions and verifies the cluster; `package.json` ships the binaries as an extra resource. Embedded provisioning was exercised against a clean data directory (initdb → start → create → 3 migrations → 53 profiles), including an idempotent rerun and external mode.
- **Phase 2 — packaging/installer:** `extraResources` includes the backend (with `scripts/`), the PostgreSQL binaries, and the frontend; the NSIS welcome copy no longer mentions a demo build or manual configuration. A clean-VM install and full NSIS build remain to be verified.
- **Phase 3 — hardening/operations:** backup/restore, PostgreSQL version guard, a “rebuild local database” recovery action, logs/diagnostics, and a cloud/external E2E pass are still to do.

## Phase 0 — Production first-run foundation

- Provisioning CLI with `embedded` and `external` modes.
- Secret generation and encrypted storage (Electron `safeStorage`/DPAPI on Windows).
- Idempotent migrations and profile sync; explicit success/failure contracts.
- Wizard database step with plain-English progress and errors.
- Done: removed the “configure manually” and legacy demo copy; removed the non-functional `postgresql` npm dependency. The wizard provisions PostgreSQL and seeds the compliance schema.
- Exit criteria: clean install runs the wizard, provisions a database, runs migrations and the
  53-profile sync, and starts the backend with no manual DB work.

## Phase 1 — Bundled PostgreSQL

- Fetch the pinned PostgreSQL 19.0.3 Windows binaries at build time; verify SHA-256.
- Package the binaries as an extra resource; do not commit them to git.
- First-run extraction (or pre-extracted resource), `initdb`, cluster start, readiness check,
  database creation, migrations, sync.
- Idempotence: safe reruns, recovery from a stopped/corrupt-but-recoverable cluster, clear errors
  for a port conflict or corrupt data directory.
- Exit criteria: clean VM with no PostgreSQL installed installs and runs the app using the bundled
  cluster; the user’s existing PostgreSQL is untouched.

## Phase 2 — Packaging and installer

- `extraResources` includes the PostgreSQL binaries and backend scripts.
- Installer copy describes automatic local database setup, not manual configuration.
- Uninstall retains data by default (with a clear choice); app data paths documented.
- Code signing, antivirus/SmartScreen, installer size/time, Windows 10/11 clean-VM matrix.
- Exit criteria: the installed app (not just the source tree) provisions and runs on a clean VM.

## Phase 3 — Hardening and operations

- `pg_dump`/`pg_restore` backup and restore tooling; backup before migrations/upgrades.
- PostgreSQL major-version guard and a documented `pg_upgrade` path.
- Health checks, logs, support diagnostics, and a “rebuild local database” recovery action.
- Security review: secrets at rest, loopback binding, least-privilege roles, uninstall behavior.
- Full E2E: registration/onboarding, compliance catalogue, documents, and a cloud/external mode
  smoke test.
- Exit criteria: production runbook, backup/restore test, upgrade test, and clean-install matrix.

## Pinned PostgreSQL artifact

- Version: 19.0.3 (EDB Windows x64 binaries)
- URL: `https://get.enterprisedb.com/postgresql/postgresql-19.0-3-windows-x64-binaries.zip`
- SHA-256: `7e955688840cafb0a9d23a9fdb16143365df5b7c7b50fdd3e5a26a5c5aa23760` for `bin/postgres.exe` (verified by `scripts/fetch-postgres.cjs`)
- Layout: `pgsql/bin/{initdb,pg_ctl,pg_isready,psql,postgres}.exe`

## Multi-tenant / cloud path

The external mode is first-class from day one:

1. Run the app against a managed PostgreSQL with `DATABASE_URL`.
2. Keep the same migrations and profile sync; add tenant scoping in the schema/application when
   the product moves to shared B2B hosting.
3. For accountants hosting multiple clients, keep the local cluster as the tenant boundary and
   expose the authenticated API; do not expose PostgreSQL directly. When the client base moves to
   cloud, switch to external mode and run the same bootstrap/migrations against the managed DB.

## Acceptance test matrix

- Clean Windows 11 VM: no PostgreSQL, no Node, no `.env` → installer → wizard defaults → app ready;
  53 profiles; zero manual steps.
- Windows 10 VM: same.
- Existing PostgreSQL on 5432: detected; default embedded cluster still works; “use existing”
  connection test works.
- Interrupted first run / port conflict / corrupt data directory: clear recovery path.
- Uninstall: retain or delete local data; both verified.
- External/cloud mode: migrations and sync run against the managed database; app starts.