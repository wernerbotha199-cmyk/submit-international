# SA-iLabs™ SubMIT™ International — Build 001 status

## Source selection

- Selected the second uploaded repository as the sole application source baseline.
- The earlier first archive was excluded from this release.
- Renamed frontend/backend project folders and npm package identities to `submit-international-*`.

## Completed in this source pass

- Rebranded product-facing UI and project metadata to **SubMIT™ International** / **SA-iLabs™**.
- Retained **Emma-i™** names, provider IDs and AI product identity.
- Replaced the old database default with `submit_international_db` and updated the Docker Compose service/container names.
- Updated the backend's static frontend build path after the folder rename.
- Removed the committed `.env.production` file from the distribution. It was environment-specific and must never be used as a shared secrets template.
- Removed the old hard-coded workstation launch scripts and the fixed PostgreSQL password. Added a first-run Windows PowerShell installer and local launcher wrappers.
- Added a Windows setup path using `winget`, `npm ci` and the existing committed lockfiles. The installer creates a random JWT secret and local PostgreSQL configuration, builds the frontend, and creates a desktop shortcut.
- Tightened the Express CORS callback so arbitrary origins are no longer accepted by default.
- Preserved the historical agreement/annexure generator files unchanged in a separate preservation bundle; they are not part of the app runtime or installer.

## Verification performed here

- Inspected both uploaded ZIPs and deliberately used only the second archive as the source baseline.
- Rebranded-source scan: no legacy product/client branding remains in the application source tree.
- Confirmed package manifests and lockfiles parse as JSON.
- Confirmed renamed frontend/backend directories and the Express static path are consistent by static inspection.

## Not yet verified

- `npm ci` could not complete in this build environment because the package registry download timed out; an offline retry confirmed a required tarball was not cached. Therefore dependencies are **not certified installed** here.
- Frontend Vite production build and backend/frontend automated test suites have not yet run.
- Windows winget/PostgreSQL installation, database startup/migrations, desktop shortcut creation and one-click launch have not yet been executed on a Windows PC.
- Full functional testing of registration, RBAC, compliance workflows, document handling, email/WhatsApp/SARS integrations and AI provider switching remains outstanding.
- Ollama first-class local provider integration and Electron packaging are later milestones, not included as completed functionality.

## Important legal and naming controls

- The original repository included historical agreement/annexure generator material containing client, ownership and IP-assignment terms. It has been preserved unchanged outside this application bundle. A product rebrand does not itself prove ownership or reverse a prior assignment. Confirm signed agreements, payment/acceptance status and any IP assignment before commercial release.
- `SubMIT™ International` is a provisional working brand. Search results show existing uses/filings involving “SUBMIT” and related marks, including a U SUBMIT filing covering risk-management software/PaaS. A proper jurisdiction-by-jurisdiction clearance is required before final adoption.

## Next acceptance gates

1. Run the installer on a clean Windows 10/11 test PC and capture exact results.
2. Run `npm ci`, frontend build, backend tests and frontend tests; fix all failures.
3. Verify PostgreSQL migrations, registration/login, role enforcement and core CRUD workflows.
4. Verify AI providers, secure credential storage, offline/local AI capability and integration boundaries.
5. Complete a security review, backup/restore test and compliance-content provenance review.
6. Only after those gates, package a signed Windows `.exe` installer (for example with Inno Setup) and proceed to Electron.
