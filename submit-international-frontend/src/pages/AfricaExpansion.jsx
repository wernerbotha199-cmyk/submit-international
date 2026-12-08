import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { getAfricaText, isRtlLocale, localeOptions } from '../i18n/africaLocales';
import './AfricaExpansion.css';

const DOMAIN_KEYS = [
  ['businessFormation','formation'],['tax','tax'],['payrollAndSocialSecurity','payroll'],
  ['employmentAndOhs','labour'],['dataProtectionAndCyber','privacy'],
  ['amlAndBeneficialOwnership','aml'],['accountingAuditAndRecords','accounting'],
  ['sectorCustomsEnvironment','sector'],['enforcementAndPenalties','enforcement'],
];
const humanize = (value) => String(value || '').replaceAll('-', ' ').replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
function lines(value) {
  if (value == null) return ['Not specified in the research profile.'];
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return [String(value)];
  if (Array.isArray(value)) return value.flatMap(lines);
  return Object.entries(value).filter(([key]) => !['sourceUrls','sourceUrl','status'].includes(key)).flatMap(([key, item]) => {
    if (item == null || item === '') return [];
    if (typeof item === 'object') return [`${humanize(key)}: ${lines(item).join('; ')}`];
    return [`${humanize(key)}: ${item}`];
  });
}


const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ordinal = (n) => `${n}${[, 'st', 'nd', 'rd'][(n % 100 >> 3 ^ 1) && n % 10] || 'th'}`;
const dayText = (d) => (d >= 31 ? 'last day' : `${ordinal(d)}`);
function describeRule(rule = {}) {
  switch (rule.type) {
    case 'monthly': {
      const after = rule.monthsAfterPeriod ?? 1;
      return `Monthly · ${dayText(rule.dayOfMonth)} of the ${after === 0 ? 'same' : after === 1 ? 'following' : `${ordinal(after)} following`} month`;
    }
    case 'annual-fixed': return `Annual · ${rule.day >= 31 ? 'end' : rule.day} ${MONTHS[rule.month - 1]}`;
    case 'annual-after-year-end': return `Annual · ${rule.monthsAfterYearEnd} months after year end`;
    case 'instalments': return `Instalments · ${dayText(rule.dayOfMonth)} of months ${rule.months.join(', ')} of the year`;
    default: return 'Schedule unavailable';
  }
}

export default function AfricaExpansion() {
  const user = useAuthStore((state) => state.user);
  const updatePreferences = useAuthStore((state) => state.updatePreferences);
  const [countries, setCountries] = useState([]);
    const [query, setQuery] = useState('');
    const [selected, setSelected] = useState(user?.preferredCountryCode || 'ZA');
    const [locale, setLocale] = useState(() => (
      localeOptions.some((item) => item.tag === user?.preferredLocale) ? user.preferredLocale : 'en-ZA'
    ));
    const [runtime, setRuntime] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [saved, setSaved] = useState(false);
    const t = getAfricaText(locale);

    useEffect(() => {
      let active = true;
      api.get('/regions/countries')
        .then((response) => {
          if (active) setCountries(response.data.data || []);
        })
        .catch(() => { if (active) setError(t.error); })
        .finally(() => { if (active) setLoading(false); });
      return () => { active = false; };
    }, []);

  useEffect(() => {
    let active = true;
    setRuntime(null);
    api.get(`/regions/runtime/${selected}`)
      .then(({ data }) => { if (active) setRuntime(data.data); })
      .catch(() => { if (active) setError(t.error); });
    return () => { active = false; };
  }, [selected]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtlLocale(locale) ? 'rtl' : 'ltr';
  }, [locale]);

  const filtered = useMemo(() => countries.filter((country) =>
    country.name.toLowerCase().includes(query.toLowerCase()) || country.code.toLowerCase().includes(query.toLowerCase())
  ), [countries, query]);
  const country = runtime?.catalogue || countries.find((item) => item.code === selected);
  const profile = runtime?.profile;
  const availableLocales = localeOptions;
    const status = profile ? t.translated : t.pending;

  const save = async () => {
    setSaving(true); setSaved(false); setError('');
    try {
      await updatePreferences(selected, locale);
      setSaved(true);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not save preferences. Please retry.');
    } finally { setSaving(false); }
  };

  if (loading) return <section className="africa-page"><p>{t.loading}</p></section>;
  return (
    <section className="africa-page" lang={locale} dir={isRtlLocale(locale) ? 'rtl' : 'ltr'}>
      <header className="africa-heading">
        <div><p className="africa-eyebrow">{t.eyebrow}</p><h1>{t.title}</h1><p>{t.subtitle}</p></div>
        <div className="africa-counts">
          <div className="africa-count"><strong>{countries.length}</strong><span>{t.countries}</span></div>
          <div className="africa-count africa-count--live"><strong>{countries.filter((c) => c.runtime?.deadlineEngine === 'live').length}</strong><span>Live deadline engines</span></div>
          <div className="africa-count"><strong>{countries.reduce((sum, c) => sum + (c.runtime?.ruleCount || 0), 0)}</strong><span>Deadline rules</span></div>
        </div>
      </header>
      {error && <div className="africa-alert" role="alert">{error}</div>}
      <div className="africa-notice"><strong>{t.legalNotice}</strong></div>
      <div className="africa-grid">
        <section className="africa-card">
          <div className="africa-card-head"><h2>{t.countries}</h2><span>{filtered.length} shown</span></div>
          <input aria-label={t.search} className="africa-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} />
          <div className="africa-country-list">{filtered.map((item) => <button key={item.code} type="button" className={selected === item.code ? 'africa-country selected' : 'africa-country'} onClick={() => { setSelected(item.code); setSaved(false); }}><span><strong>{item.name}</strong><small>{item.region} · {item.code}</small></span><span className={item.runtime?.deadlineEngine === 'live' ? 'status status-live' : 'status status-profile'}>{item.runtime?.deadlineEngine === 'live' ? `${item.runtime.ruleCount} deadlines` : 'Profile only'}</span></button>)}</div>
        </section>
        <section className="africa-card africa-detail">
          <p className="africa-eyebrow">{t.selected}</p>
          {country ? <>
            <h2>{country.name}</h2><p>{country.region} · ISO 3166-1 alpha-2: {country.code}</p>
            <div className="africa-detail-row"><span>{t.coverage}</span><strong>{status}</strong></div>
            <div className="africa-detail-row"><span>{t.legal}</span><strong>{profile ? t.translated : selected === 'ZA' ? t.baseline : t.none}</strong></div>
                        <div className="africa-detail-row"><span>Deadline engine</span><strong>{runtime ? (runtime.deadlineRuntime?.ruleCount ? `Live · ${runtime.deadlineRuntime.ruleCount} rules (${runtime.deadlineRuntime.verification})` : 'Profile only — no dated rules yet') : 'Loading…'}</strong></div>
                        <div className="africa-detail-row"><span>Runtime source</span><strong>{runtime?.source || 'Loading…'}</strong></div>
                        {profile?.currency && <div className="africa-detail-row"><span>Currency</span><strong>{profile.currency}</strong></div>}
                        <div className="africa-detail-row"><span>Profile date</span><strong>{profile?.researchAsOf || (selected === 'ZA' ? 'Existing South African baseline' : t.translated)}</strong></div>
                        <p className="africa-detail-note">{t.legalNotice}</p>
          </> : <p>{t.loading}</p>}
          <div className="africa-preferences">
            <h3>{t.languages}</h3>
            <label htmlFor="africa-locale">{t.translation}</label>
            <select id="africa-locale" value={locale} onChange={(e) => { setLocale(e.target.value); setSaved(false); }}>
                          {availableLocales.map((item) => <option key={item.tag} value={item.tag}>{item.name}</option>)}
                        </select>
                        <p className="africa-detail-note">{t.translated}</p>
            <button type="button" className="africa-save" disabled={saving} onClick={save}>{saving ? 'Saving…' : t.save}</button>
            {saved && <span className="africa-saved" role="status">{t.saved}</span>}
          </div>
        </section>
      </div>

      {runtime?.deadlineRules?.length > 0 && <section className="africa-card africa-deadlines">
        <div className="africa-card-head"><div><p className="africa-eyebrow">LIVE DEADLINE ENGINE</p><h2>Filing & payment deadlines · {country?.name}</h2></div><span>{runtime.deadlineRules.length} rules</span></div>
        <div className="africa-deadline-table" role="table" aria-label="Deadline rules">
          {runtime.deadlineRules.map((entry) => (
            <div className="africa-deadline" role="row" key={entry.code}>
              <div role="cell"><strong>{entry.title}</strong><small>{entry.code}{entry.authority ? ` · ${entry.authority}` : ''}</small></div>
              <div role="cell" className="africa-deadline-when">{describeRule(entry.rule)}</div>
              <div role="cell"><span className={`status ${entry.verificationStatus === 'research' ? 'status-research' : 'status-live'}`}>{entry.verificationStatus === 'research' ? 'Sourced · review pending' : 'Verified'}</span></div>
              <div role="cell">{entry.sources?.[0]?.url && <a href={entry.sources[0].url} target="_blank" rel="noreferrer">Source</a>}</div>
            </div>
          ))}
        </div>
        <p className="africa-detail-note">Dated tasks are generated from these rules in country workspaces. Rules marked “review pending” are sourced from official or reputable references but not yet signed off by a named reviewer — confirm with the authority before filing.</p>
      </section>}

      {profile && <section className="africa-card africa-domains">
        <div className="africa-card-head"><div><p className="africa-eyebrow">COUNTRY COMPLIANCE PROFILE</p><h2>{t.domains} · {country.name}</h2></div><span>AFRICA-00{profile.code === 'KM' || profile.code === 'CG' || profile.code === 'CD' || profile.code === 'DJ' || profile.code === 'EG' ? '3' : profile.code === 'BI' || profile.code === 'CV' || profile.code === 'CM' || profile.code === 'CF' || profile.code === 'TD' ? '2' : '1'}</span></div>
        <div className="africa-domain-grid">{DOMAIN_KEYS.map(([key,label]) => {
          const domain = profile[key];
          return <article className="africa-domain" key={key}><h3>{t[label]}</h3><span className="status">{t.translated}</span><ul>{lines(domain).slice(0,8).map((line,index) => <li key={index}>{line}</li>)}</ul></article>;
        })}</div>
        {profile.verificationIssues?.length > 0 && <div className="africa-issues"><h3>{t.issues}</h3><ul>{profile.verificationIssues.map((issue,index) => <li key={index}>{issue}</li>)}</ul></div>}
        {profile.sourceRegister?.length > 0 && <div className="africa-sources"><h3>{t.sources}</h3>{profile.sourceRegister.map((source,index) => <div className="africa-source" key={index}><strong>{source.instrument}</strong><span>{source.verification}</span>{source.sourceUrl && <a href={source.sourceUrl} target="_blank" rel="noreferrer">Open source</a>}</div>)}</div>}
        <p className="africa-detail-note">{t.legalNotice}</p>
      </section>}
      <section className="africa-card africa-languages">
        <div className="africa-card-head"><div><p className="africa-eyebrow">LANGUAGE FOUNDATION</p><h2>{t.languages}</h2></div><span>{availableLocales.length} available</span></div>
        <div className="africa-language-grid">{availableLocales.map((item) => <div className="africa-language" key={item.tag}><strong>{item.name}</strong><span>{item.tag} · {item.script}</span><small>{item.translated ? t.translated : t.fallback}</small></div>)}</div>
        <p className="africa-detail-note">{t.legalNotice}</p>
      </section>
      <p className="africa-back"><Link to="/settings">Settings</Link> · <Link to="/">Dashboard</Link></p>
    </section>
  );
}
