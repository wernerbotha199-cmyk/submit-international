# Consolidated production context — Latesr session

Last updated: 2026-12-08 (SAST)
Active workfolder: `C:\Users\Chris\.copilot\repos\submit-international-production`
Canonical repo: `wernerbotha199-cmyk/submit-international`
Branch: `wernerbotha199-cmyk-jubilant-system`
HEAD: `2bf40e26de3bce99c25ff7abab76368c050e187b` — `build: production frontend bundle`
Project/session: `Latesr session`

## Consolidation state

- The new folder is the sole active production workspace. It contains the consolidated backend, frontend, Electron desktop shell, docs, and the 54-country data work.
- The older worktrees/folders under `C:\Users\Chris\.copilot\repos\copilot-worktrees\submit-international\...` are rollback references. They are not the active workspace. Do not switch to them or delete them until the backup is verified.
- HEAD is `2bf40e2`. The working tree is not clean: `M package.json`, `M package-lock.json`, `D BUILD-001-STATUS.md`, `D SETUP-NGROK.bat`, `?? submit-international-backend/data/`; `AGENTS.md`/`CONTEXT.md` are untracked. `PHASE_2_AUTH_IMPLEMENTATION.md` was restored from HEAD. Inspect the uncommitted changes before committing/pushing; do not commit data/secrets.
- `submit-international-backend/data/` is untracked runtime state: `submit.sqlite` 135,168 bytes + WAL/SHM; directory 216K. Do not commit it.

## Verified runtime

- Backend: `GET http://127.0.0.1:5000/health` -> 200; `GET /` -> 200; `GET /api/health` -> 404 (not an endpoint).
- Production frontend bundle is built and served by the backend at `:5000`.
- Production env: `submit-international-backend/src/config/env.js` loads `.env.production` when `NODE_ENV=production`; `.env` for dev/test. The new folder's `.env.production` is 494 bytes, local-only, ignored; `.env` is the dev file; `.env.example` is redacted.
- Runtime data: SQLite at `submit-international-backend/data/submit.sqlite`; 135,168 bytes; WAL/SHM present. The runtime is using it.

## 54-country status

- The data model/plan covers 54 African countries: 53 non-SA profiles plus a South Africa baseline.
- The current batch data has 53 unique non-SA profiles; the SA baseline is separate. `tests/africaBatchData.test.js` and the docs are the source of truth.
- Production verification of non-SA obligations is not complete; 0 non-SA profiles are production-verified. Do not claim the product is fully operational for all 54. The user's goal is the 54-country coverage and data/seed; the remaining work is verification, review, and production sign-off per the plan.
- Source files: `src/services/africaComplianceCatalogue.js`, `submit-international-backend/src/data/compliance/africa-batch-*.json`, `docs/AFRICA_COMPLIANCE_RESEARCH_AND_EXECUTION_PLAN.md`, `scripts/sync-africa-compliance-profiles.js`, `scripts/build-africa-research-report.js`.

## Backup status

- A background backup is archiving the old `.git`/worktree admin, old PostgreSQL data, bank details, release/release2 artifacts, old worktree release/release2/postgresql19/env files, and `release-artifacts-backup`. The process is `proc_61cf453ca412`; the verified path is written to `.verified-path` only after extraction checks.
- The backup excludes `node_modules`, built frontend chunks, SQLite logs/temp files, and logs; it is not a full copy of the new folder.
- The new folder's `.env.production` and `submit-international-backend/data/` are not in that backup. Before deleting old worktrees, create a consistent backup of the new folder: use SQLite `.backup`/`VACUUM INTO` for `submit.sqlite`, copy `.env.production`, and verify the SQLite `PRAGMA integrity_check`. Do not delete old worktrees until the backup is complete and the new folder's data/env are included.
- The backup process may still be running; check `.verified-path` and the process before declaring it complete.

## Open tasks

1. Verify the backup process completed; check `.verified-path`; if not, wait/repair.
2. Create the separate new-folder backup for `.env.production` + SQLite; verify SQLite `PRAGMA integrity_check`.
3. Run the backend/frontend tests and report exact results; the live runtime is healthy, but the test suites should be re-run after the consolidation.
4. Inspect the uncommitted working-tree changes (`package.json`, `package-lock.json`, deleted `BUILD-001-STATUS.md`, `SETUP-NGROK.bat`); decide commit/push; do not commit data/secrets.
5. Only after 1-2, delete/archive old worktrees/folders and compress a backup; then repost the new workfolder/repo.
6. Do not claim 54-country production readiness until the non-SA verification gate is complete.

## Commands

- Backend: `cd submit-international-backend && npm ci` (if needed), `npm test`, `npm run migrate`, `NODE_ENV=production npm start`.
- Frontend: `cd submit-international-frontend && npm ci` (if needed), `npm run test:run`, `npm run build`.
- Desktop: root `npm run install:backend`, `npm run install:frontend`, `npm run build:frontend`, `npm run dist:win`.
- Health: `curl -sS -m 5 http://127.0.0.1:5000/health`; `curl -sS -m 5 http://127.0.0.1:5000/`.
- Resume this session: `hermes -c "Latesr session" --in "C:\Users\Chris\.copilot\repos\submit-international-production"`.