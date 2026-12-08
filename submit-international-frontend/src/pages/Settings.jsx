import { useEffect, useMemo, useState } from 'react';
import { useSettingsStore } from '../stores/settingsStore';
import { useAuthStore } from '../stores/authStore';
import { localeOptions } from '../i18n/africaLocales';
import Icon from '../components/Icon';
import api from '../services/api';
import './Settings.css';

const OPENROUTER_KEYS_URL = 'https://openrouter.ai/settings/keys';
const OPENROUTER_PRIVACY_URL = 'https://openrouter.ai/settings/privacy';

function openExternal(url) {
  if (window.submitSetup?.openOpenRouterKeys && url === OPENROUTER_KEYS_URL) {
    window.submitSetup.openOpenRouterKeys();
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

function Notice({ tone = 'info', children }) {
  return <div className={`st-notice st-notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>{children}</div>;
}

function Section({ icon, title, description, children, aside }) {
  return (
    <section className="st-card">
      <header className="st-card__head">
        <span className="st-card__icon"><Icon name={icon} size={18} /></span>
        <div className="st-card__titles">
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {aside}
      </header>
      <div className="st-card__body">{children}</div>
    </section>
  );
}

function Row({ label, hint, htmlFor, children }) {
  return (
    <div className="st-row">
      <label className="st-row__label" htmlFor={htmlFor}>
        {label}
        {hint && <small>{hint}</small>}
      </label>
      <div className="st-row__control">{children}</div>
    </div>
  );
}

function JurisdictionSection() {
  const user = useAuthStore((state) => state.user);
  const updatePreferences = useAuthStore((state) => state.updatePreferences);
  const [countries, setCountries] = useState([]);
  const [country, setCountry] = useState(user?.preferredCountryCode || 'ZA');
  const [locale, setLocale] = useState(user?.preferredLocale || 'en-ZA');
  const [state, setState] = useState({ saving: false, saved: false, error: '' });

  useEffect(() => {
    api.get('/regions/countries')
      .then(({ data }) => setCountries(data.data || []))
      .catch(() => setCountries([{ code: 'ZA', name: 'South Africa' }]));
  }, []);
  useEffect(() => {
    setCountry(user?.preferredCountryCode || 'ZA');
    setLocale(user?.preferredLocale || 'en-ZA');
  }, [user?.preferredCountryCode, user?.preferredLocale]);

  const save = async () => {
    setState({ saving: true, saved: false, error: '' });
    try {
      await updatePreferences(country, locale);
      setState({ saving: false, saved: true, error: '' });
    } catch (error) {
      setState({ saving: false, saved: false, error: error.response?.data?.message || error.message || 'Could not save preferences.' });
    }
  };

  return (
    <Section icon="globe" title="Jurisdiction & language"
      description="The country whose compliance context the dashboard and Emma-i use, and your interface language.">
      <Row label="Compliance country" hint="Default jurisdiction across the workspace" htmlFor="st-country">
        <select id="st-country" className="st-input" value={country}
          onChange={(e) => { setCountry(e.target.value); setState((s) => ({ ...s, saved: false })); }}>
          {countries.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
        </select>
      </Row>
      <Row label="Interface language" hint="Legal content stays in its source language or an approved translation" htmlFor="st-locale">
        <select id="st-locale" className="st-input" value={locale}
          onChange={(e) => { setLocale(e.target.value); setState((s) => ({ ...s, saved: false })); }}>
          {localeOptions.map((l) => <option key={l.tag} value={l.tag}>{l.name}</option>)}
        </select>
      </Row>
      <div className="st-actions">
        <button type="button" className="st-btn st-btn--primary" disabled={state.saving} onClick={save}>
          {state.saving ? 'Saving…' : 'Save preferences'}
        </button>
      </div>
      {state.saved && <Notice tone="success">Jurisdiction and language saved.</Notice>}
      {state.error && <Notice tone="error">{state.error}</Notice>}
    </Section>
  );
}

function AiSection() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = ['admin', 'owner'].includes(String(user?.role || '').toLowerCase());
  const { ai, defaultModel, models, modelsError, loading, saving, testing, error, testResult,
    fetchSettings, fetchModels, saveSettings, testConnection } = useSettingsStore();

  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState(defaultModel);
  const [customModel, setCustomModel] = useState(false);
  const [temperature, setTemperature] = useState(0.2);
  const [maxTokens, setMaxTokens] = useState(1200);
  const [saved, setSaved] = useState(false);

  useEffect(() => { fetchSettings(); fetchModels(); }, [fetchSettings, fetchModels]);
  useEffect(() => {
    if (!ai) return;
    setModel(ai.model);
    setTemperature(ai.temperature);
    setMaxTokens(ai.maxTokens);
  }, [ai]);

  const modelListed = useMemo(() => models.some((m) => m.id === model), [models, model]);
  useEffect(() => { if (models.length && !modelListed) setCustomModel(true); }, [models.length, modelListed]);

  const dirty = ai && (apiKey.trim() || model !== ai.model || Number(temperature) !== ai.temperature || Number(maxTokens) !== ai.maxTokens);

  const save = async () => {
    setSaved(false);
    const ok = await saveSettings({
      ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
      model,
      temperature: Number(temperature),
      maxTokens: Number(maxTokens),
    });
    if (ok) { setApiKey(''); setSaved(true); }
  };

  const status = !ai ? null : ai.configured
    ? <span className="st-pill st-pill--ok"><span className="st-dot" />Connected</span>
    : <span className="st-pill st-pill--warn"><span className="st-dot" />Not configured</span>;

  return (
    <Section icon="sparkles" title="Emma-i AI assistant"
      description="Emma-i runs on OpenRouter. The free models router picks an available zero-cost model for each request, so there is nothing to install and nothing to pay."
      aside={status}>
      {loading && !ai && <p className="st-muted">Loading AI settings…</p>}

      {ai && (
        <>
          <div className="st-keybox">
            <div>
              <strong>API key</strong>
              <p className="st-muted">
                {ai.configured
                  ? (ai.keySource === 'environment'
                    ? <>Using key {ai.keyHint} from the server environment (OPENROUTER_API_KEY). A key saved here takes priority.</>
                    : <>Key {ai.keyHint} is saved encrypted and never sent back to the browser.</>)
                  : <>Create a free key at OpenRouter (sign in, then “Create key”) and paste it below.</>}
              </p>
            </div>
            <button type="button" className="st-btn st-btn--ghost" onClick={() => openExternal(OPENROUTER_KEYS_URL)}>
              Get a free key <Icon name="arrowRight" size={14} />
            </button>
          </div>

          {!isAdmin && <Notice>Only an administrator can change AI settings.</Notice>}

          <Row label={ai.configured ? 'Replace API key' : 'OpenRouter API key'} hint="Starts with sk-or-" htmlFor="st-key">
            <div className="st-inline">
              <input id="st-key" className="st-input st-input--mono" type={showKey ? 'text' : 'password'}
                autoComplete="off" spellCheck={false} placeholder={ai.configured ? `Saved (${ai.keyHint}) — paste a new key to replace` : 'sk-or-v1-…'}
                value={apiKey} disabled={!isAdmin} onChange={(e) => { setApiKey(e.target.value); setSaved(false); }} />
              <button type="button" className="st-btn st-btn--ghost st-btn--icon" onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? 'Hide key' : 'Show key'} disabled={!apiKey}>
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
          </Row>

          <Row label="Model" hint={`Default: ${defaultModel} (free models router)`} htmlFor="st-model">
            {customModel ? (
              <div className="st-inline">
                <input id="st-model" className="st-input st-input--mono" value={model} disabled={!isAdmin}
                  placeholder="google/gemma-4-31b-it:free" onChange={(e) => { setModel(e.target.value); setSaved(false); }} />
                {models.length > 0 && (
                  <button type="button" className="st-btn st-btn--ghost" onClick={() => { setCustomModel(false); setModel(defaultModel); }}>List</button>
                )}
              </div>
            ) : (
              <div className="st-inline">
                <select id="st-model" className="st-input" value={model} disabled={!isAdmin}
                  onChange={(e) => { setModel(e.target.value); setSaved(false); }}>
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id === defaultModel ? 'Free models router (recommended)' : m.name}
                      {m.contextLength ? ` · ${Math.round(m.contextLength / 1000)}k context` : ''}
                    </option>
                  ))}
                </select>
                <button type="button" className="st-btn st-btn--ghost" disabled={!isAdmin} onClick={() => setCustomModel(true)}>Custom</button>
              </div>
            )}
            {modelsError && <small className="st-muted">Model list unavailable ({modelsError}); enter a model id manually.</small>}
          </Row>

          <Row label="Creativity" hint="Lower is more precise and consistent" htmlFor="st-temp">
            <div className="st-inline">
              <input id="st-temp" type="range" min="0" max="1" step="0.05" className="st-range" value={temperature} disabled={!isAdmin}
                onChange={(e) => { setTemperature(e.target.value); setSaved(false); }} />
              <span className="st-value">{Number(temperature).toFixed(2)}</span>
            </div>
          </Row>

          <Row label="Maximum answer length" hint="Tokens per reply (64–8000)" htmlFor="st-tokens">
            <input id="st-tokens" type="number" min="64" max="8000" step="50" className="st-input st-input--short" value={maxTokens} disabled={!isAdmin}
              onChange={(e) => { setMaxTokens(e.target.value); setSaved(false); }} />
          </Row>

          {isAdmin && (
            <div className="st-actions">
              <button type="button" className="st-btn st-btn--ghost" disabled={testing || (!ai.configured && !apiKey.trim())}
                onClick={() => testConnection({ ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}), model })}>
                <Icon name="refresh" size={14} /> {testing ? 'Testing…' : 'Test connection'}
              </button>
              {ai.keySource === 'settings' && (
                <button type="button" className="st-btn st-btn--danger" disabled={saving}
                  onClick={async () => { setSaved(false); await saveSettings({ clearApiKey: true }); }}>
                  Remove key
                </button>
              )}
              <button type="button" className="st-btn st-btn--primary" disabled={saving || !dirty} onClick={save}>
                {saving ? 'Saving…' : 'Save AI settings'}
              </button>
            </div>
          )}

          {testResult && (testResult.ok
            ? <Notice tone="success">Connected to {testResult.model} in {(testResult.latencyMs / 1000).toFixed(1)} s.</Notice>
            : <Notice tone="error">{testResult.message}
              {/ZDR|privacy|Zero Data Retention/i.test(testResult.message || '') && (
                <> <button type="button" className="st-btn st-btn--ghost" onClick={() => openExternal(OPENROUTER_PRIVACY_URL)}>Open OpenRouter privacy settings</button></>
              )}</Notice>)}
          {saved && <Notice tone="success">AI settings saved.</Notice>}
        </>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </Section>
  );
}

export default function Settings() {
  return (
    <div className="page-container st-page">
      <div className="st-hero">
        <span className="st-eyebrow">Workspace</span>
        <h1>Settings</h1>
        <p>Jurisdiction, language and the Emma-i AI assistant.</p>
      </div>
      <JurisdictionSection />
      <AiSection />
    </div>
  );
}
