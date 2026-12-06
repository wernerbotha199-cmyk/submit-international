# SubMIT™ International

**A SA-iLabs™ compliance and regulatory intelligence platform, powered by Emma-i™.**

This repository contains the SubMIT International desktop application, built with an Electron shell, React/Vite frontend, and Express API.

## Windows desktop app

Build the Windows x64 installer with Node.js and npm:

```cmd
npm install
npm run dist:win
```

The installer is written to `release\\SubMIT International Setup 2.1.0.exe`. Its guided setup explains the app requirements, creates a Start menu shortcut that launches the installed application directly, and offers an optional desktop shortcut. After launch, the first-run guide covers PostgreSQL/JWT configuration, optional local Ollama setup, and manually pinning the app to the taskbar.

## Manual development setup

Requirements: Node.js 20+ and npm. Install the root, backend, and frontend dependencies, then run the combined development command:

```cmd
npm install
npm run install:backend
npm run install:frontend
npm run dev
```

Configure PostgreSQL and a unique JWT secret before using account endpoints. Apply database migrations with `npm run migrate --prefix submit-international-backend`. The root `npm run dev` starts the local API, waits for its dashboard endpoint to respond, then starts Vite on port 5173 with API requests proxied to `127.0.0.1:5000`.

## Project layout

- `submit-international-frontend/` — React 18 + Vite user interface.
- `submit-international-backend/` — Express API, PostgreSQL migrations, authentication, AI provider framework and application services.
- `electron/` — desktop shell, guided setup window, and restricted preload bridge.
- `scripts/dev.cjs` — backend-first local development launcher.
- `docker-compose.yml` — optional container-based deployment configuration.
- Historical legal-generator source has been preserved separately and is not bundled with the application.

## Release status and limitations

The Windows installer is unsigned and uses Electron's default executable icon; it is not a certified production release. The installer does not bundle, provision, or configure PostgreSQL. Real account registration, login, and onboarding are available only after a PostgreSQL service, database migrations, and a strong JWT secret are configured; production startup fails closed when the database or required settings are unavailable. Other modules may still contain sample, empty, or incomplete data, and durable document-vault storage is not established by this change. Do not enter sensitive information until your organization has reviewed the deployment and storage controls.

## Brand and legal note

Product-facing application branding uses **SubMIT™ International** and **SA-iLabs™**. **Emma-i™** is retained as a separate SA-iLabs-owned AI identity. The historical legal-generator material is preserved unchanged because it contains client, ownership and IP-assignment statements; it is excluded from the runtime installer. Do not alter or delete those historical records without checking the underlying signed agreements and confirming the rights position.

The SubMIT name is provisional pending a proper trademark clearance in the intended countries and relevant software/service classes. Use of ™ does not mean the mark is registered.


## Electron + Emma-i local AI

The `feature/electron-ollama-wizard` branch now includes the first end-to-end desktop launch path:

- Run `npm run dev` from the repository root to start the local API and Vite together; Vite starts only after the backend dashboard endpoint responds.
- Electron main/preload process with context isolation, sandboxing and a restricted setup IPC bridge.
- The assisted Windows installer explains the app before installation, always creates a Start menu shortcut to the installed application, and asks before creating a desktop shortcut. The first-run guide explains the workspace, data limitations, optional AI, and user-approved taskbar pinning.
- First-run setup checks the local Ollama API, opens the official Ollama Windows download page, and can pull `qwen2.5:1.5b` with progress and cancellation. AI setup is optional; the user can continue without Ollama.
- Selecting **Start SubMIT International** starts the Express backend as a child process using Electron's bundled Node runtime, waits for its health endpoint, and opens the React application and its local API on `127.0.0.1:5100` (separate from the existing CMD development server on port 5000). A production desktop startup requires a configured PostgreSQL service and strong `JWT_SECRET`; the packaged app does not create or store a secret automatically.
- The desktop build packages backend production dependencies and the built frontend outside the ASAR archive so Windows can launch the service with a real working directory. The NSIS installer preserves Ollama and its model directory on uninstall.
- Backend AI endpoints call local Ollama at `127.0.0.1:11434` and return explicit unavailable/model-missing errors rather than fake success.
- A Windows GitHub Actions workflow builds the x64 NSIS installer and publishes it as a workflow artifact. The installer is not yet signed.

### Build locally

Use Node.js 22 LTS or newer on Windows:

```cmd
npm install
npm run dist:win
```

The installer is written to `release\\`. The build installs backend/frontend dependencies, downloads the pinned PostgreSQL binaries, compiles the frontend before packaging. The GitHub Actions workflow performs the same build on a Windows runner.

### Local database

The desktop app bundles PostgreSQL 19 Windows binaries under `resources/postgresql/pgsql` and provisions a private cluster per user under the Electron user-data folder (`%LOCALAPPDATA%\SubMIT International\pg\data`). The first-run wizard initializes the cluster, creates the app database, applies the three migrations, and syncs the 53 profile rows. It is idempotent: later launches start the existing cluster and skip completed work. To refresh the bundled binaries before packaging:

```cmd
npm run fetch:postgres
```

`npm run dist:win` runs the fetch automatically. The binaries are downloaded from the EnterpriseDB Windows x64 archive, extracted, and verified to contain `bin/postgres.exe`; they are not committed to git. External/company-managed PostgreSQL remains available through `DATABASE_URL` (or the discrete `DATABASE_*` settings) for cloud and multi-tenant B2B deployments.

### Current functional limitations

- First-run setup opens the official Ollama download page; it does not silently install Ollama. After installing Ollama, restart the setup screen/app if Windows has not refreshed PATH.
- First-run setup provisions a bundled PostgreSQL 19 cluster (or uses an external `DATABASE_URL`), creates the database/user, applies `migrations/001_international_runtime_core.sql`, `002_jurisdiction_compliance_profiles.sql`, and `003_users_registration_onboarding.sql`, and loads the 53-profile Africa catalogue. The wizard never asks for psql, SQL, or environment variables. Registration creates a persistent user and owned company; optional company registration/tax details and onboarding completion are persisted. Missing production settings or a database connection prevent startup; there is no demo-account or local-token fallback. This application does not currently establish durable vault storage or certify the rest of the compliance modules as production-ready.
- AI endpoints currently provide generic assistance based on the supplied request body; they are not yet grounded in a customer's stored compliance records. Local AI requires Ollama and the model to be installed.
- Ollama Cloud authorization, secure cloud credential storage, and persistent AI provider preferences are not implemented. No cloud fallback is enabled.
- Windows installer compilation and clean-machine acceptance tests must pass before calling this a customer-ready release. GitHub Actions build output is a test artifact, not a signed production release.

## Africa compliance research and reference data

The 54-jurisdiction catalogue contains the existing South African module baseline plus 53 non-South-African research profiles in `submit-international-backend/src/data/compliance/africa-batch-001.json` through `africa-batch-011.json`. Generate the country-by-country research index and four-pass execution plan with:

```cmd
npm run report:africa-compliance --prefix submit-international-backend
```

The report is written to `docs/AFRICA_COMPLIANCE_RESEARCH_AND_EXECUTION_PLAN.md`. It reproduces the existing profile findings, source URLs, and open verification gaps; it does not refresh or independently validate linked laws. All 53 non-South-African profiles remain research-only and are not yet normalized into exactly ten verified obligation records each. The ten minimum obligation slots are a research scaffold, not activated filing duties.

When PostgreSQL is configured, apply the migrations and seed versioned copies of all 53 research profiles:

```cmd
npm run migrate --prefix submit-international-backend
npm run sync:africa-compliance --prefix submit-international-backend
```

The source JSON remains the research authoring format. Set `AFRICA_COMPLIANCE_PROFILE_STORAGE=postgres` only after migration and sync to make country-profile API and Emma-i lookups use the persisted PostgreSQL snapshot. The AI and APIs continue to label these profiles as unverified. Current AI grounding is limited to country selection and keyword-selected profile topics; embeddings/vector search, live official-source retrieval, and user-document-grounded compliance evaluation are not implemented. Government filing connectors and automated submissions are not available until each authority publishes a supported interface and the relevant authentication, consent, legal review, and audit controls are implemented.

The public `/countries` page previews Algeria, Angola, Benin, Botswana, and Burkina Faso. These are read-only research drafts, not legal advice, and cannot trigger operational tasks or submissions. All other application workspace routes require a validated account session.

Local AI output is assistive and must not be treated as legal advice, proof of compliance, or an authoritative statement of current filing requirements. Cloud inference is not enabled as an automatic fallback.
