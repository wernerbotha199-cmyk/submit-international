# SubMIT International — active agent workspace

Active workfolder: `C:\Users\Chris\.copilot\repos\submit-international-production`
Canonical repo: `wernerbotha199-cmyk/submit-international`
Branch: `wernerbotha199-cmyk-jubilant-system`
HEAD: `2bf40e26de3bce99c25ff7abab76368c050e187b` — `build: production frontend bundle`
Project/session: `Latesr session`

Read `CONTEXT.md` for the full handoff before destructive, packaging, or release work.

## Non-negotiables

- This folder is the active production workspace. Older worktrees/folders under `C:\Users\Chris\.copilot\repos\copilot-worktrees\...` are rollback references only.
- Do not delete old worktrees, releases, or artifacts until the backup has completed and verified. The verified path is written to `.verified-path`; check it before any deletion.
- The current backup covers the old worktrees/release artifacts, not the new folder's `.env.production` or `submit-international-backend/data/`. Add a consistent backup of the new folder's production data and `.env.production` before deleting old worktrees.
- Production config: `submit-international-backend/src/config/env.js` loads `.env.production` when `NODE_ENV=production`; it loads `.env` for development/test. `.env.production` is local-only, ignored, and must never be committed or printed. `.env.example` is the redacted template.
- `submit-international-backend/data/` is runtime state (SQLite + WAL/SHM), untracked. Do not commit it. Back it up with SQLite's `.backup`/`VACUUM INTO`, not a raw copy while the runtime is writing.
- Do not commit or push unless the user asks. Commit only source/build/config/docs; never data/secrets.
- If `PHASE_2_AUTH_IMPLEMENTATION.md` is missing, restore it with `git restore PHASE_2_AUTH_IMPLEMENTATION.md`; it is tracked at HEAD.
- `BUILD-001-STATUS.md` is the pre-consolidation source pass; it is not the current runtime status.

## Current verified state

- Working tree is not clean at the time of writing: `M package.json`, `M package-lock.json`, `D BUILD-001-STATUS.md`, `D SETUP-NGROK.bat`, `?? submit-international-backend/data/`; `AGENTS.md`/`CONTEXT.md` are untracked. Inspect the diffs before commit/push; do not commit data/secrets.
- `GET http://127.0.0.1:5000/health` -> 200; `GET /` -> 200; `/api/health` -> 404 (not an endpoint).
- Production frontend bundle is built; backend serves it at `:5000`.
- Data: `submit.sqlite` 135,168 bytes + WAL/SHM; directory 216K; untracked.
- 54-country scope: 53 non-SA compliance profiles plus a South Africa baseline; 53 unique profiles in the data. Docs may say 54; production verification of non-SA obligations is not complete. Do not claim 54 fully operational or production-verified. Source of truth: `tests/africaBatchData.test.js`, `docs/AFRICA_COMPLIANCE_RESEARCH_AND_EXECUTION_PLAN.md`, `src/services/africaComplianceCatalogue.js`.

## Commands

- Backend: `cd submit-international-backend && npm ci` (if needed), `npm test`, `npm run migrate`, `NODE_ENV=production npm start` (loads `.env.production`).
- Frontend: `cd submit-international-frontend && npm ci` (if needed), `npm run test:run`, `npm run build`.
- Desktop: root `npm run install:backend`, `npm run install:frontend`, `npm run build:frontend`, `npm run dist:win` (packaging only when requested).
- Health: `curl -sS -m 5 http://127.0.0.1:5000/health` and `curl -sS -m 5 http://127.0.0.1:5000/`.

## Session

The new session is named `Latesr session` and is scoped to this workfolder. Resume with:

`hermes -c "Latesr session" --in "C:\Users\Chris\.copilot\repos\submit-international-production"`