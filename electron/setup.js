const $ = (id) => document.getElementById(id);
const panels = [...document.querySelectorAll('.step-panel')];
const stepItems = [...document.querySelectorAll('.stepper li')];
let currentStep = 0;
let ollamaStatus = null;
let backendReady = false;
let dbReady = false;
let provisioning = false;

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
  if (currentStep === 3 && !ollamaStatus) checkOllama();
    const focusId = currentStep === 2 ? 'dbButton' : (currentStep === panels.length - 1 ? 'launch' : 'next');
    $(focusId).focus();
}

async function checkOllama() {
  $('status').textContent = 'Checking local Ollama service…';
  $('check').disabled = true;
  try {
    ollamaStatus = await window.submitSetup.status();
    $('status').textContent = ollamaStatus.running
      ? `Ollama is running. ${ollamaStatus.modelReady ? 'The starter model is ready.' : 'The starter model is not downloaded yet.'}`
      : ollamaStatus.installed
        ? 'Ollama is installed, but its local service is not responding. Start Ollama and check again.'
        : 'Ollama was not detected. You can install it or continue without AI.';
    $('pull').disabled = !ollamaStatus.running || ollamaStatus.modelReady;
    $('install').hidden = Boolean(ollamaStatus.running);
    $('aiHelp').textContent = ollamaStatus.modelReady
      ? `Ready to use ${ollamaStatus.model}. AI responses can be inaccurate and should be checked.`
      : 'Ollama is optional. SubMIT can open without it.';
    if (ollamaStatus.modelReady) $('log').textContent = `Ready: ${ollamaStatus.model}`;
  } catch (error) {
    ollamaStatus = null;
    $('status').textContent = `Could not check Ollama: ${error.message}`;
  } finally {
    $('check').disabled = false;
  }
}

$('back').addEventListener('click', () => showStep(currentStep - 1));
$('next').addEventListener('click', () => showStep(currentStep + 1));

$('check').addEventListener('click', checkOllama);
$('install').addEventListener('click', async () => {
  $('install').disabled = true;
  $('status').textContent = 'Installing Ollama. Keep this window open…';
  $('log').textContent = '';
  try {
    ollamaStatus = await window.submitSetup.openInstaller();
    await checkOllama();
  } catch (error) {
    $('status').textContent = `Ollama could not be installed automatically: ${error.message} You can continue without AI.`;
  } finally {
    $('install').disabled = false;
  }
});

$('pull').addEventListener('click', async () => {
  $('pull').disabled = true;
  $('log').textContent = 'Starting the model download…';
  try {
    const result = await window.submitSetup.pullModel();
    $('log').textContent += `\nDownload complete: ${result.model}`;
    ollamaStatus = null;
    await checkOllama();
  } catch (error) {
    $('log').textContent += `\n${error.message}`;
    $('pull').disabled = false;
  }
});

$('cancel').addEventListener('click', async () => {
  try {
    await window.submitSetup.cancelPull();
    $('log').textContent += '\nDownload cancellation requested.';
  } catch (error) {
    $('log').textContent += `\n${error.message}`;
  }
});

async function provisionDatabase() {
  if (provisioning) return dbReady;
  provisioning = true;
  $('dbButton').disabled = true;
  $('dbButton').textContent = 'Setting up…';
  $('dbStatus').textContent = 'Preparing the local database…';
  $('dbHelp').textContent = 'This can take a minute on first run. Later launches are quick.';
  $('dbLog').textContent = 'Starting the database setup…';
  try {
    const result = await window.submitSetup.provisionDatabase();
    if (!result.ok) throw new Error(result.error || 'Database setup failed.');
    dbReady = true;
    $('dbStatus').textContent = 'Local database is ready.';
    $('dbHelp').textContent = 'SubMIT is connected and the compliance schema is applied.';
    $('dbLog').textContent += `\nReady: local SQLite database at ${result.databasePath}.`;
    $('dbButton').textContent = 'Recheck database';
    return true;
  } catch (error) {
    dbReady = false;
    $('dbStatus').textContent = 'Database setup needs attention.';
    $('dbHelp').textContent = 'Review the log below, then retry. Nothing was uploaded.';
    $('dbLog').textContent += `\n${error.message}`;
    $('dbButton').textContent = 'Retry database setup';
    return false;
  } finally {
    provisioning = false;
    $('dbButton').disabled = false;
  }
}

$('dbButton').addEventListener('click', provisionDatabase);

$('launch').addEventListener('click', async () => {
  $('launch').disabled = true;
  $('launchStatus').textContent = 'Starting the local SubMIT service…';
  try {
    if (!dbReady) {
      $('launchStatus').textContent = 'Preparing the local database…';
      const ready = await provisionDatabase();
      if (!ready) throw new Error('Database setup failed.');
    }
    await window.submitSetup.launchApp();
        backendReady = true;
        $('launchStatus').textContent = 'Opening the application…';
        window.location.href = 'http://127.0.0.1:5100/';
      } catch (error) {
    $('launchStatus').textContent = `Could not start SubMIT: ${error.message}`;
    $('launch').disabled = false;
  }
});

$('openApp').addEventListener('click', () => {
  if (backendReady) window.location.href = 'http://127.0.0.1:5100/';
});

window.submitSetup.onPullProgress((text) => {
  $('log').textContent = (`${$('log').textContent}\n${text}`).slice(-10000);
  $('log').scrollTop = $('log').scrollHeight;
});

window.submitSetup.onProvisionProgress((event) => {
  if (event?.message) {
    $('dbLog').textContent = `${event.message}\n${$('dbLog').textContent}`.slice(-10000);
    $('dbLog').scrollTop = $('dbLog').scrollHeight;
  }
});

// First run: provision the bundled database before the user sees the launch screen,
// then hand them a single Start action. The installer launches this app for them.
showStep(2);
provisionDatabase().then((ready) => {
  if (ready) showStep(4);
});
