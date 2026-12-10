import { useEffect, useState } from 'react';
import { useSettingsStore } from '../stores/settingsStore';
import { useAuthStore } from '../stores/authStore';
import { localeOptions } from '../i18n/africaLocales';
import Icon from '../components/Icon';
import LocalModelManager from '../components/LocalModelManager';
import api from '../services/api';
import './Settings.css';


function openExternal(url) {
  if (window.submitSetup?.openExternal) window.submitSetup.openExternal(url);
  else window.open(url, '_blank', 'noopener,noreferrer');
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

function ProviderCard({ provider, isAdmin, saving, onSave, onTest, testResult, testing }) {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState(provider.model);
  const [baseUrl, setBaseUrl] = useState(provider.baseUrl || '');
  const [models, setModels] = useState([]);
  useEffect(() => { setModel(provider.model); setBaseUrl(provider.baseUrl || ''); }, [provider.model, provider.baseUrl]);
  useEffect(() => {
    if (!provider.configured) return;
    api.get('/ai-settings/models', { params: { provider: provider.id } })
      .then(({ data }) => setModels(data.models || []))
      .catch(() => setModels([]));
  }, [provider.id, provider.configured]);

  const dirty = apiKey.trim() || model !== provider.model || (provider.id === 'custom' && baseUrl !== (provider.baseUrl || ''));
  const save = async () => {
    const change = { model };
    if (apiKey.trim()) change.apiKey = apiKey.trim();
    if (provider.id === 'custom') change.baseUrl = baseUrl;
    if (await onSave({ providers: { [provider.id]: change } })) setApiKey('');
  };
  const pill = provider.coolingDownUntil
    ? <span className="st-pill st-pill--warn"><span className="st-dot" />{provider.lastError || 'Rate limited'}</span>
    : provider.configured
      ? <span className="st-pill st-pill--ok"><span className="st-dot" />{provider.primary ? 'Primary' : (provider.enabled ? 'Fallback' : 'Off')}</span>
      : <span className="st-pill"><span className="st-dot" />Not connected</span>;

  return (
    <div className="st-provider" style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 14, marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <strong>{provider.name}</strong>
        <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {provider.configured && <small className="st-muted">{provider.requestsToday} requests today</small>}
          {pill}
        </span>
      </div>
      <p className="st-muted" style={{ margin: '6px 0 10px' }}>{provider.note}</p>
      {provider.id === 'custom' && (
        <Row label="Endpoint URL" hint="OpenAI-compatible, ending in /v1" htmlFor={`st-url-${provider.id}`}>
          <input id={`st-url-${provider.id}`} className="st-input st-input--mono" value={baseUrl} disabled={!isAdmin}
            placeholder="http://127.0.0.1:11434/v1" onChange={(e) => setBaseUrl(e.target.value)} />
        </Row>
      )}
      {!provider.noKey && <>
      <Row label={provider.configured ? 'Replace API key' : 'API key'} hint={provider.keyExample} htmlFor={`st-key-${provider.id}`}>
        <div className="st-inline">
          <input id={`st-key-${provider.id}`} className="st-input st-input--mono" type={showKey ? 'text' : 'password'}
            autoComplete="off" spellCheck={false} disabled={!isAdmin}
            placeholder={provider.configured ? `Saved (${provider.keyHint}) — paste a new key to replace` : provider.keyExample}
            value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
          <button type="button" className="st-btn st-btn--ghost st-btn--icon" onClick={() => setShowKey((v) => !v)} disabled={!apiKey}>
            {showKey ? 'Hide' : 'Show'}
          </button>
          {provider.keyUrl && (
            <button type="button" className="st-btn st-btn--ghost" onClick={() => openExternal(provider.keyUrl)}>
              Get a free key <Icon name="arrowRight" size={14} />
            </button>
          )}
        </div>
      </Row>
      <Row label="Model" hint={`Default: ${provider.defaultModel || 'enter a model id'}`} htmlFor={`st-model-${provider.id}`}>
        <input id={`st-model-${provider.id}`} className="st-input st-input--mono" list={`st-models-${provider.id}`} value={model}
          disabled={!isAdmin} onChange={(e) => setModel(e.target.value)} />
        <datalist id={`st-models-${provider.id}`}>
          {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </datalist>
      </Row>
      </>}
      {provider.noKey && (
        <Row label="Model" hint="Runs on this computer">
          <span className="st-input st-input--mono" style={{ display: 'inline-block' }}>{provider.model}</span>
        </Row>
      )}
      {provider.noKey && <LocalModelManager isAdmin={isAdmin} />}
      {isAdmin && (
        <div className="st-actions">
          <button type="button" className="st-btn st-btn--ghost" disabled={testing || (!provider.configured && !apiKey.trim())}
            onClick={() => onTest({ provider: provider.id, model, ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}), ...(provider.id === 'custom' ? { baseUrl } : {}) })}>
            <Icon name="refresh" size={14} /> {testing ? 'Checking…' : (provider.noKey ? 'Check' : 'Check key')}
          </button>
          {provider.configured && !provider.primary && (
            <button type="button" className="st-btn st-btn--ghost" disabled={saving} onClick={() => onSave({ provider: provider.id })}>Make primary</button>
          )}
          {provider.configured && !provider.primary && (
            <button type="button" className="st-btn st-btn--ghost" disabled={saving}
              onClick={() => onSave({ providers: { [provider.id]: { enabled: !provider.enabled } } })}>
              {provider.enabled ? 'Disable fallback' : 'Enable fallback'}
            </button>
          )}
          {provider.configured && !provider.noKey && (
            <button type="button" className="st-btn st-btn--danger" disabled={saving}
              onClick={() => onSave({ providers: { [provider.id]: { clearApiKey: true } } })}>Remove key</button>
          )}
          {!provider.noKey && (
            <button type="button" className="st-btn st-btn--primary" disabled={saving || !dirty} onClick={save}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          )}
        </div>
      )}
      {testResult && testResult.provider === provider.id && (testResult.ok
        ? <Notice tone={testResult.modelAvailable === false ? 'info' : 'success'}>
            {provider.noKey ? 'Built-in AI is running' : 'Key accepted'} ({(testResult.latencyMs / 1000).toFixed(1)} s).
            {testResult.modelAvailable === false && <> The model {testResult.model} is not in this key&apos;s model list; pick one from the list.</>}
          </Notice>
        : <Notice tone="error">{testResult.message}</Notice>)}
    </div>
  );
}

function AiSection() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = ['admin', 'owner'].includes(String(user?.role || '').toLowerCase());
  const { ai, loading, saving, testing, error, testResult, fetchSettings, saveSettings, testConnection } = useSettingsStore();
  const [temperature, setTemperature] = useState(0.2);
  const [maxTokens, setMaxTokens] = useState(1200);
  const [saved, setSaved] = useState(false);
  const [lastTest, setLastTest] = useState(null);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);
  useEffect(() => { if (ai) { setTemperature(ai.temperature); setMaxTokens(ai.maxTokens); } }, [ai]);

  const save = async (payload) => {
    setSaved(false);
    const ok = await saveSettings(payload);
    if (ok) setSaved(true);
    return ok;
  };
  const test = async (payload) => {
    const result = await testConnection(payload);
    setLastTest({ ...result, provider: payload.provider });
  };
  const providers = ai?.providers || [];
  const ordered = [...providers].sort((a, b) => (b.primary - a.primary) || (b.configured - a.configured));
  const status = !ai ? null : ai.configured
    ? <span className="st-pill st-pill--ok"><span className="st-dot" />Connected</span>
    : <span className="st-pill st-pill--warn"><span className="st-dot" />Not configured</span>;
  const generalDirty = ai && (Number(temperature) !== ai.temperature || Number(maxTokens) !== ai.maxTokens);

  return (
    <Section icon="sparkles" title="Emma-i AI assistant"
      description="Emma-i runs on a built-in AI model on this computer: free, unlimited, no key needed, and your data stays on the PC. You can optionally add cloud providers; the primary answers first and the others take over if it is busy."
      aside={status}>
      {loading && !ai && <p className="st-muted">Loading AI settings…</p>}
      {!isAdmin && <Notice>Only an administrator can change AI settings.</Notice>}
      {ai && !ai.configured && (
        <Notice>The built-in AI is not running. Restart SubMIT International; if it still does not start, you can connect a cloud provider below.</Notice>
      )}
      {ordered.map((p) => (
        <ProviderCard key={p.id} provider={p} isAdmin={isAdmin} saving={saving} testing={testing}
          onSave={save} onTest={test} testResult={lastTest || (testResult && { ...testResult, provider: ai.provider })} />
      ))}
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
          <button type="button" className="st-btn st-btn--primary" disabled={saving || !generalDirty}
            onClick={() => save({ temperature: Number(temperature), maxTokens: Number(maxTokens) })}>
            {saving ? 'Saving…' : 'Save answer settings'}
          </button>
        </div>
      )}
      {saved && <Notice tone="success">AI settings saved.</Notice>}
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
