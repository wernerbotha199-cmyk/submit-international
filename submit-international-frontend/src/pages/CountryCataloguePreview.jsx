import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './CountryCataloguePreview.css';

export default function CountryCataloguePreview() {
  const [countries, setCountries] = useState([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/regions/country-preview')
      .then(({ data }) => {
        if (!active) return;
        setCountries(data.data || []);
        setDisclaimer(data.disclaimer || '');
      })
      .catch(() => { if (active) setError('Country research previews are temporarily unavailable. Please try again later.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <main className="country-preview">
      <header className="country-preview-header">
        <div>
          <p className="country-preview-eyebrow">SubMIT International · Africa</p>
          <h1>Country research previews</h1>
          <p>Explore the first five Africa research profiles. These are drafts for orientation—not operational compliance guidance.</p>
        </div>
        <nav aria-label="Account">
          <Link to="/login">Sign in</Link>
          <Link className="country-preview-register" to="/register">Create account</Link>
        </nav>
      </header>

      <section className="country-preview-notice" role="note">
        <strong>Research draft · not legal advice</strong>
        <p>{disclaimer || 'These country profiles are research drafts. They are not verified legal advice and cannot be used to create compliance submissions or operational tasks.'}</p>
      </section>

      {loading && <p role="status">Loading country previews…</p>}
      {error && <p className="country-preview-error" role="alert">{error}</p>}
      {!loading && !error && (
        <section className="country-preview-grid" aria-label="Draft country profiles">
          {countries.map((country) => (
            <article className="country-preview-card" key={country.code}>
              <div className="country-preview-card-heading">
                <span className="country-preview-code">{country.code}</span>
                <span className="country-preview-status">Research draft</span>
              </div>
              <h2>{country.name}</h2>
              <p className="country-preview-region">{country.region}{country.currency ? ` · ${country.currency}` : ''}</p>
              {country.registrationAuthorities.length > 0 && (
                <p><strong>Registration research:</strong> {country.registrationAuthorities.join(', ')}</p>
              )}
              {country.researchAsOf && <p className="country-preview-date">Research as of {country.researchAsOf}</p>}
              <h3>Research areas</h3>
              <ul>
                {country.topics.map((topic) => <li key={topic.label}>{topic.label}<span>{topic.status}</span></li>)}
              </ul>
              <p className="country-preview-disabled">Read-only preview · operational submissions disabled</p>
            </article>
          ))}
        </section>
      )}
      <footer className="country-preview-footer">
        <span>Profiles are not verified for operational use.</span>
        <Link to="/login">Return to sign in</Link>
      </footer>
    </main>
  );
}
