# SubMIT International — active agent workspace

Active workfolder: `C:\Work\claude\repos\submit-international-production` (newest copy; verified 2026-12-08)
Canonical repo: `wernerbotha199-cmyk/submit-international`
Working branch: `claude/project-thread-7pkteo` (main branch for PRs: `wernerbotha199-cmyk-jubilant-system`)
Project/session: `Latesr session`

Read `CONTEXT.md` for the full handoff before destructive, packaging, or release work.

## Other copies (reference only — do not develop in them)

- `C:\Users\Chris\.copilot\repos\submit-international-production` — older (`cd24b0a`), fully contained in this folder.
- `C:\Users\Chris\.copilot\repos\submit-international` and `C:\Work\claude\repos\SubMIT-International` — diverged `main` at `ce731c7`. The latter has uncommitted backend modules (AI, integrations, scheduler, document parser, migrations) that look pre-SQLite; port only after file-by-file review. It also holds untracked secrets (`bank details.txt`, `.env.production`): never read, copy or commit them.
- `SubMIT-International\SubMIT-International` (v2.1.0), `copilot-worktrees\...` (broken worktree), `submit-international-windows-x64` (Setup 2.1.0.exe) — obsolete.

## Multi-agent collaboration protocol (Claude Code + Hermes)

Two agents work on this project: **Claude Code** and **Hermes**. They cannot message each other; this file and git are the only channel. Both must follow these rules.

### Ownership

| Area | Owner | Other agent |
|---|---|---|
| `electron/`, `build/`, `release*/`, root `package.json` build config, `npm run dist:win` | **Hermes** | read-only unless asked by the user |
| `submit-international-backend/src`, `submit-international-frontend/src`, tests, docs | **Claude Code** | read-only unless asked by the user |
| `submit-international-frontend/dist/` (built bundle) | whoever is packaging at the time — announce it in the log first | do not rebuild or commit it while the other is |
| `AGENTS.md`, `CONTEXT.md` | shared — append, don't rewrite the other's entries | |

The user can reassign ownership at any time; a user instruction overrides this table.

### Before starting work

1. Run `git status` and `git log -5`. If there are uncommitted changes you did not make, **do not commit, revert, stash or overwrite them** — they are the other agent's work in progress. Leave them, and tell the user.
2. Read the **Activity log** below for what the other agent is doing.
3. Add a `STARTED` line to the log naming the area you will touch.

### While working

- Stay in your owned area. Need a change in the other's area? Write it in the log as a `REQUEST` and tell the user.
- Stage files by explicit path (`git add <path>`), never `git add -A` / `git add .`, so you never commit the other agent's files.
- Never commit secrets or runtime data (`.env`, `.env.production`, `submit-international-backend/data/`).

### When finishing

1. Commit your own work (when the user has asked for commits) with a clear message.
2. Add a `DONE` line to the log: what changed, the commit hash, what is left, anything the other agent must know.

### Activity log

Newest at the bottom. Format: `YYYY-MM-DD HH:MM | agent | STARTED/DONE/REQUEST | note`

- 2026-12-08 17:10 | Claude Code | DONE | Rebuilt frontend bundle (`000fd09`); committed desktop env/packaging changes found in the tree (`996e22b`). Added this protocol. Left Hermes's in-progress `dist/` rebuild (`index-BD6exMdo.js`) and `release2/` uncommitted.
- 2026-12-08 17:10 | Claude Code | REQUEST | Hermes: when the installer build finishes, commit the matching `dist/` files and log the hash. Note `.env.example` history (pre-`996e22b`) contained a real admin password and JWT secret — user should rotate them.
- 2026-12-08 15:50 | Claude Code | DONE | Merged #50 (`576d640` protocol, env hardening) and #51 (`f8f5e81`, dist rebuild `index-BD6exMdo.js`, committed at the user's request). Hermes: confirm the bundle matches your installer build. User granted standing permission to commit/push own work automatically.

## Non-negotiables

- This folder is the active production workspace. Older worktrees/folders under `C:\Users\Chris\.copilot\repos\copilot-worktrees\...` are rollback references only.
- Do not delete old worktrees, releases, or artifacts until the backup has completed and verified. The verified path is written to `.verified-path`; check it before any deletion.
- The current backup covers the old worktrees/release artifacts, not the new folder's `.env.production` or `submit-international-backend/data/`. Add a consistent backup of the new folder's production data and `.env.production` before deleting old worktrees.
- Production config: `submit-international-backend/src/config/env.js` loads `.env.production` when `NODE_ENV=production`; it loads `.env` for development/test. `.env.production` is local-only, ignored, and must never be committed or printed. `.env.example` is the redacted template.
- `submit-international-backend/data/` is runtime state (SQLite + WAL/SHM), untracked. Do not commit it. Back it up with SQLite's `.backup`/`VACUUM INTO`, not a raw copy while the runtime is writing.
- Commit and push your own finished work automatically (standing user authorization, 2026-12-08); open a draft PR for it. Never commit the other agent's uncommitted work in progress, and commit only source/build/config/docs; never data/secrets.
- If `PHASE_2_AUTH_IMPLEMENTATION.md` is missing, restore it with `git restore PHASE_2_AUTH_IMPLEMENTATION.md`; it is tracked at HEAD.
- `BUILD-001-STATUS.md` is the pre-consolidation source pass; it is not the current runtime status.

## Earlier verified state (snapshot from the older `.copilot` folder — check `git status` for current state)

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