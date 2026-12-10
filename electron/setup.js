const $ = (id) => document.getElementById(id);
const panels = [...document.querySelectorAll('.step-panel')];
const stepItems = [...document.querySelectorAll('.stepper li')];
let currentStep = 0;
let backendReady = false;
let dbReady = false;
let provisioning = false;
let appUrl = 'http://127.0.0.1:5100/';

function showStep(index) {
  currentStep = Math.max(0, Math.min(index, panels.length - 1));
  panels.forEach((panel, panelIndex) => {
    panel.hidden = panelIndex !== currentStep;
  });
  stepItems.forEach((item, itemIndex) => {
    if (itemIndex === currentStep) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
    item.classList.toggle('complete', itemIndex < currentStep);
  });
  $('back').disabled = currentStep === 0;
  $('next').hidden = currentStep === panels.length - 1;
  $('stepStatus').textContent = `Step ${currentStep + 1} of ${panels.length}`;
  $('next').disabled = currentStep === 2 && !dbReady;
    const focusId = currentStep === panels.length - 1 ? 'launch' : 'next';
    $(focusId).focus();
}

$('back').addEventListener('click', () => showStep(currentStep - 1));
$('next').addEventListener('click', () => showStep(currentStep + 1));

$('openKeys').addEventListener('click', () => window.submitSetup.openOpenRouterKeys());

const DB_STEPS = ['create', 'migrate', 'seed', 'connect'];
const DB_IDS = { create: 'dbStepCreate', migrate: 'dbStepMigrate', seed: 'dbStepSeed', connect: 'dbStepConnect' };
function markDbStep(step) {
  const reached = step === 'done' ? DB_STEPS.length : DB_STEPS.indexOf(step);
  if (reached < 0) return;
  DB_STEPS.forEach((name, index) => {
    const el = $(DB_IDS[name]);
    el.classList.toggle('done', index < reached);
    el.classList.toggle('active', index === reached);
  });
}
function setCard(card, state, badge) {
  $(card).dataset.state = state;
  $(card === 'dbCard' ? 'dbBadge' : 'aiBadge').textContent = badge;
}

async function provisionDatabase() {
  if (provisioning) return dbReady;
  provisioning = true;
  $('dbButton').hidden = true;
  setCard('dbCard', 'working', 'Working');
  markDbStep('create');
  $('dbStatus').textContent = 'Preparing the local database…';
  $('dbHelp').textContent = 'This takes a few seconds. Later launches only check and update it.';
  $('dbLog').textContent = 'Starting the database setup…';
  try {
    const result = await window.submitSetup.provisionDatabase();
    if (!result.ok) throw new Error(result.error || 'Database setup failed.');
    dbReady = true;
    markDbStep('done');
    setCard('dbCard', 'done', 'Ready');
    $('dbStatus').textContent = 'Database created, updated, seeded and connected.';
    $('dbHelp').textContent = `Stored on this computer: ${result.databasePath}`;
    $('dbLog').textContent += `\nReady: local SQLite database at ${result.databasePath}.`;
    updateNext();
    return true;
  } catch (error) {
    dbReady = false;
    setCard('dbCard', 'error', 'Needs attention');
    $('dbStatus').textContent = 'Database setup needs attention.';
    $('dbHelp').textContent = 'Open the setup log below for details, then retry. Nothing was uploaded.';
    $('dbLog').textContent += `\n${error.message}`;
    $('dbButton').hidden = false;
    updateNext();
    return false;
  } finally {
    provisioning = false;
  }
}

$('dbButton').addEventListener('click', provisionDatabase);

// ---- Emma-i model -------------------------------------------------------------------------
const ai = window.submitAi;
let aiInfo = null;
const gb = (bytes) => `${(bytes / 1024 ** 3).toFixed(bytes > 1024 ** 3 ? 1 : 2)} GB`;
const mb = (bytes) => `${Math.round(bytes / 1024 ** 2)} MB`;
function duration(seconds) {
  if (!Number.isFinite(seconds)) return '';
  if (seconds < 90) return `${Math.max(1, Math.round(seconds))} s left`;
  return `${Math.round(seconds / 60)} min left`;
}
function setBar(percent) {
  const value = Math.max(0, Math.min(100, percent || 0));
  $('aiBar').style.width = `${value}%`;
  document.querySelector('#aiCard .progress').setAttribute('aria-valuenow', String(Math.round(value)));
}
function selectedModel() {
  return aiInfo?.models.find((m) => m.id === $('aiModelSelect').value);
}
function describeSelection() {
  const model = selectedModel();
  if (!model) return;
  $('aiModelName').textContent = model.name;
  $('aiModelSummary').textContent = `Quality ${model.quality}/5. ${model.summary} Speed: ${model.speed}. ${model.bundled ? 'Included.' : `Download ${gb(model.size)}.`} License: ${model.license}.`;
  const isActive = model.id === aiInfo.active;
  $('aiInstall').hidden = isActive && model.installed;
  $('aiInstall').textContent = model.installed ? 'Use this model' : (aiInfo.pending === model.id ? 'Resume download' : 'Download and use');
  if (isActive && model.installed) {
    setCard('aiCard', 'done', 'Installed');
    setBar(100);
    $('aiProgressText').textContent = 'Installed and connected. Emma-i uses this model.';
  }
}
function renderModels(info) {
  aiInfo = info;
  const select = $('aiModelSelect');
  const current = select.value;
  select.innerHTML = '';
  for (const model of info.models) {
    const option = document.createElement('option');
    option.value = model.id;
    const stars = '★'.repeat(model.quality || 0) + '☆'.repeat(5 - (model.quality || 0));
    const tags = [model.id === info.recommended ? 'recommended for this PC' : '', model.installed ? 'installed' : gb(model.size), !model.fits ? 'needs more memory' : ''].filter(Boolean).join(' · ');
    option.textContent = `${stars}  ${model.name} (${tags})`;
    select.append(option);
  }
  select.value = current && info.models.some((m) => m.id === current) ? current : (info.pending || info.recommended);
  $('aiRamNote').textContent = `This computer has ${info.ramGb} GB of memory. The recommendation leaves room for SubMIT and Windows.`;
  describeSelection();
}
async function refreshModels() {
  if (!ai) return null;
  const info = await ai.models();
  renderModels(info);
  return info;
}
async function installSelected() {
  const model = selectedModel();
  if (!model) return;
  setCard('aiCard', 'working', model.installed ? 'Switching' : 'Downloading');
  $('aiInstall').hidden = true;
  $('aiPause').hidden = model.installed;
  $('aiProgressText').textContent = model.installed ? 'Loading the model…' : 'Connecting to Hugging Face…';
  const result = await ai.install(model.id);
  if (!result.ok) {
    setCard('aiCard', 'error', 'Error');
    $('aiProgressText').textContent = result.error;
    $('aiInstall').hidden = false;
  }
}
if (ai) {
  $('aiModelSelect').addEventListener('change', describeSelection);
  $('aiInstall').addEventListener('click', installSelected);
  $('aiPause').addEventListener('click', async () => {
    await ai.cancel();
    $('aiPause').hidden = true;
    await refreshModels();
    $('aiInstall').hidden = false;
    setCard('aiCard', 'working', 'Paused');
  });
  ai.onProgress((p) => {
    if (p.id !== $('aiModelSelect').value) return;
    if (p.phase === 'downloading') {
      setCard('aiCard', 'working', 'Downloading');
      $('aiPause').hidden = false;
      setBar(p.percent);
      const speed = p.bytesPerSecond ? ` · ${mb(p.bytesPerSecond)}/s · ${duration(p.etaSeconds)}` : '';
      $('aiProgressText').textContent = `${gb(p.received)} of ${gb(p.total)} (${Math.floor(p.percent)}%)${speed}`;
    } else if (p.phase === 'verifying') {
      setCard('aiCard', 'working', 'Verifying');
      $('aiPause').hidden = true;
      setBar(p.percent);
      $('aiProgressText').textContent = `Checking the SHA-256 fingerprint… ${Math.floor(p.percent)}%`;
    } else if (p.phase === 'done') {
      setBar(100);
      $('aiPause').hidden = true;
      setCard('aiCard', 'working', 'Loading');
      $('aiProgressText').textContent = 'Downloaded and verified. Loading the model…';
    } else if (p.phase === 'error') {
      setCard('aiCard', 'error', 'Paused');
      $('aiPause').hidden = true;
      $('aiInstall').hidden = false;
      $('aiInstall').textContent = 'Retry download';
      $('aiProgressText').textContent = `${p.error} Emma-i keeps using the starter model meanwhile.`;
    }
  });
  ai.onStatus((s) => {
    if (s.status === 'ready') {
      refreshModels();
    } else if (s.status === 'starting' && aiInfo) {
      $('aiProgressText').textContent = `Loading ${s.modelName}…`;
    }
  });
}

// Start the recommended download straight away so it runs while the database is set up.
async function startAi() {
  if (!ai) {
    setCard('aiCard', 'done', 'Built in');
    $('aiModelName').textContent = 'Emma-i built-in model';
    return;
  }
  const info = await refreshModels();
  const target = info.pending || info.recommended;
  const model = info.models.find((m) => m.id === target);
  if (info.download.downloading) {
    $('aiModelSelect').value = info.download.id;
    describeSelection();
    setCard('aiCard', 'working', 'Downloading');
    $('aiPause').hidden = false;
  } else if (model && (!model.installed || model.id !== info.active)) {
    $('aiModelSelect').value = model.id;
    describeSelection();
    await installSelected();
  } else {
    setCard('aiCard', 'done', 'Installed');
  }
}

function updateNext() {
  if (currentStep === 2) $('next').disabled = !dbReady;
}

$('launch').addEventListener('click', async () => {
  $('launch').disabled = true;
  $('launchStatus').textContent = 'Starting the local SubMIT service…';
  try {
    if (!dbReady) {
      $('launchStatus').textContent = 'Preparing the local database…';
      const ready = await provisionDatabase();
      if (!ready) throw new Error('Database setup failed.');
    }
    const started = await window.submitSetup.launchApp();
    if (started?.url) appUrl = started.url.replace(/\/?$/, '/');
        backendReady = true;
        $('launchStatus').textContent = 'Opening the application…';
        window.location.href = appUrl;
      } catch (error) {
    $('launchStatus').textContent = `Could not start SubMIT: ${error.message}`;
    $('launch').disabled = false;
  }
});

$('openApp').addEventListener('click', () => {
  if (backendReady) window.location.href = appUrl;
});

window.submitSetup.onProvisionProgress((event) => {
  if (event?.step) markDbStep(event.step);
  if (event?.message) {
    $('dbLog').textContent = `${event.message}\n${$('dbLog').textContent}`.slice(-10000);
    $('dbLog').scrollTop = $('dbLog').scrollHeight;
  }
});

// First run: provision the bundled database before the user sees the launch screen,
// then hand them a single Start action. The installer launches this app for them.
showStep(2);
startAi().catch((error) => {
  setCard('aiCard', 'error', 'Paused');
  $('aiProgressText').textContent = `${error.message} Emma-i uses the starter model meanwhile.`;
});
provisionDatabase();
