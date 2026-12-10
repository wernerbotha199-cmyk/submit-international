# SubMIT International — active agent workspace

Active workfolder: `C:\Work\claude\repos\submit-international-production` (newest copy; verified 2026-12-08)
Canonical repo: `wernerbotha199-cmyk/submit-international`
Checked-out branch: `wernerbotha199-cmyk-jubilant-system` (the GitHub main branch; keep it checked out here)
Project/session: `Latesr session`

Read `CONTEXT.md` for the full handoff before destructive, packaging, or release work.

## Keeping environments in sync (local folder ⇄ GitHub ⇄ cloud / Hermes)

GitHub (`origin/wernerbotha199-cmyk-jubilant-system`) is the hub. This folder pulls from it automatically.

- **Auto-sync:** Windows scheduled task `SubMIT GitHub Sync` runs `scripts/sync-from-github.ps1` every 5 minutes and at logon. It fetches and **fast-forwards only**: it never stashes, resets, rebases or pushes, and skips (logging why) when another branch is checked out, a merge is in progress, local commits aren't on GitHub yet, or incoming files overlap uncommitted edits. Status: `%LOCALAPPDATA%\submit-sync\status.txt`; history: `sync.log` next to it. Run it by hand: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts\sync-from-github.ps1`.
- **Cloud sessions:** work on their own `claude/*` branch and land through a PR into the main branch; once merged, this folder picks it up within 5 minutes.
- **Local agents (Claude Code, Hermes):** work in this folder on the main branch. Keep uncommitted edits short-lived — they pause the sync for files they overlap. Commit finished work, then push it (or open a PR) so cloud sessions see it.
- Keep `wernerbotha199-cmyk-jubilant-system` checked out here; the sync deliberately does nothing on any other branch.
- Turn off: `Disable-ScheduledTask -TaskName 'SubMIT GitHub Sync'`; remove: `Unregister-ScheduledTask -TaskName 'SubMIT GitHub Sync'`.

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
- 2026-12-08 18:10 | Claude Code (local) | DONE | Switched this folder to `wernerbotha199-cmyk-jubilant-system` at `d5dab6b` (local `dist/` rebuild was identical to #53). Added `scripts/sync-from-github.ps1` + scheduled task `SubMIT GitHub Sync` (pull-only, every 5 min). See "Keeping environments in sync".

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

`hermes -c "Latesr session" --in "C:\Work\claude\repos\submit-international-production"`- 2026-12-08 19:25 | Claude Code (local) | DONE | Login "network error": the dist bundle had `VITE_API_URL=http://127.0.0.1:5100/api` baked in (desktop port) while the server runs on :5000. `src/services/api.js` now always uses same-origin `/api` when served over http(s). Rebuilt `dist/` (`index-Cm2zaXxM.js`), uncommitted.
- 2026-12-08 19:25 | Claude Code (local) | REQUEST | Hermes: don't set `VITE_API_URL` when building the installer; it's no longer needed (Electron loads the app from the backend origin). Ollama setup was removed from `electron/` at the user's request (OpenRouter replaces it).
- 2026-12-08 20:50 | Claude Code (local) | DONE | OpenRouter Settings panel (`settingsStore.js`, `Settings.jsx/.css`); brand favicons/manifest/logos, navy #183058 + green #309050 palette across frontend CSS; deadline-rule files for 50 of 54 countries (research status, sourced, 249 rules) + `countryRuntimeSummary`, `/api/regions/runtime-coverage`, rule digest on `/api/regions/runtime/:code`; Africa Expansion + dashboard show live deadline counts; test `tests/deadlineRuleFiles.test.js`. Backend 93/93, frontend 30/30. Rebuilt `dist/` (`index-DCWELhg0.js`). Uncommitted. Left: GW, TG (group 4 research still running), ER/ST have no sourceable rules; wider UI polish.
- 2026-12-08 21:05 | Claude Code (local) | DONE | Super admin (`users.is_super_admin`, migration 008; `npm run superadmin` reads SUPERADMIN_EMAIL/PASSWORD from env), Admin console (`/admin`: overview/system health, users create/role/activate/platform-admin, companies, audit), SSE realtime (`/api/events`, live dashboard/notifications/admin), UI i18n (`/api/i18n/translate` + `ui_translations` cache, migration 009; page-wide translator in `I18nProvider`), AI replies in the user language, clear error for OpenRouter ZDR account block. Backend 95/95, frontend 30/30, dist rebuilt. Uncommitted. AI/translation need the OpenRouter privacy setting changed (ZDR off, free endpoints on).
- 2026-12-08 22:05 | Claude Code (local) | DONE | Milestone tag `v3.2.0-milestone` on `02edd01` (pushed). Emma-i verified replying via free-model fallback after the OpenRouter privacy setting was changed. Roll back to this point with `git checkout v3.2.0-milestone`.
- 2026-12-08 22:25 | Claude Code (local) | STARTED | Packaging at the user's request: version 3.2.0, `npm run dist:win` into `release2/` (rebuilds `dist/`). Hermes: hold off on packaging until the DONE line.
- 2026-12-08 22:50 | Claude Code (local) | DONE | Packaged at the user's request: `release2/SubMIT-Africa-v3.1-Alpha.exe` (NSIS wizard, max compression, opt-in desktop shortcut, Start menu, launch on finish; wizard text updated for OpenRouter) plus `release2/SubMIT-International-Setup-3.2.0.exe`. App version 3.2.0. Smoke test of win-unpacked: /health 200, DB connected, latest bundle served. Backend node_modules restored for Node (dev deps + better-sqlite3 rebuilt). Unsigned (no code-signing cert).
- 2026-12-08 23:00 | Claude Code (local) | DONE | MAJOR MILESTONE tag `v3.1-alpha-production-1` (first production distribution, `release2/SubMIT-Africa-v3.1-Alpha.exe`, sha256 29fda220…b12). Note: the folder had been left on a detached HEAD at `v3.2.0-milestone`; the packaging commit was cherry-picked onto the main branch. Keep `wernerbotha199-cmyk-jubilant-system` checked out — use `git switch --detach <tag>` only for inspection, then switch back.
- 2026-12-09 10:00 | Claude Code (local) | DONE | v3.2.1 at the user's request: multi-provider AI (Google AI Studio default, Groq/NVIDIA/OpenRouter/custom fallback, answer cache, migration 010), seed step on every launch (src/config/seed.js; first account = platform super admin), notification prefs/status/phone + Vault upload/analyze (migration 011), audit report fix, JSON 404 for /api, 401 -> sign-in, Electron: free-port fallback, clean env (no inherited OPENROUTER_API_KEY), awaited backend stop, unreadable secrets kept. Packaged release2/SubMIT-Africa-v3.2.1.exe and copied it to C:\Work\Published\Distribution_Production\SubMIT. Backend 95/95, frontend 30/30, packaged fresh-DB smoke 31/31. Line-ending-only diffs in other files left uncommitted.

- 2026-12-09 13:10 | Claude Code (local) | STARTED | User instruction (overrides ownership): bundled local AI (llama.cpp + Reasoning-0.5b GGUF) as default Emma-i provider. Touching backend aiProvider/seed/migrations, frontend Settings, AND electron/main.cjs, setup wizard, root package.json build config, new scripts/fetch-local-ai.cjs; will package dist:win. Hermes: hold off on electron/ and packaging until DONE.

- 2026-12-10 15:50 | Claude Code (local) | STARTED | User instruction: setup wizard downloads best Hugging Face model for the PC (Qwen3 4B/1.7B, verified) while DB installs; AI + backend watchdogs; DB migrate/seed/verify every launch; Dashboard hero + polish; 75% default zoom. Touching electron/, frontend, backend aiProvider/migrate, will package dist:win. Hermes: hold off on electron/ and packaging until DONE.
- 2026-12-10 18:20 | Claude Code (local) | DONE | v3.3.0+v3.4.0 (uncommitted until now): built-in Emma-i Local (llama.cpp + starter GGUF, loopback, per-launch key, Vulkan->CPU), setup wizard runs DB install and verified HF model download (Qwen3 4B / Phi-4 mini / SmolLM3 3B / Qwen3 1.7B, RAM-based pick, resume, SHA-256), hot model switch, AI and backend watchdogs, migrate+seed+integrity check every launch, Settings model manager + header status chip, Africa hero, logo fix, 75% zoom. Backend 101/101, frontend 30/30, packaged smoke ok (wizard, DB, Qwen3 1.7B answer via local, clean quit). Published Distribution_Production/SubMIT/SubMIT-Africa-v3.4.0.exe (sha256 18d765d063ef...). Hermes: dist:win now runs fetch:local-ai; new electron/localAi.cjs, modelCatalog.cjs, modelDownloader.cjs.
