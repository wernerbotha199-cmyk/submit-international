import { useEffect, useState } from 'react';

// Choose, download and switch the on-device Emma-i model (desktop app only). Downloads come
// from Hugging Face, are SHA-256 verified, resume after interruptions and continue while the
// user works; Emma-i switches to the new model by itself when it is ready.
const gb = (bytes) => `${(bytes / 1024 ** 3).toFixed(bytes >= 1024 ** 3 ? 1 : 2)} GB`;

export default function LocalModelManager({ isAdmin }) {
  const ai = typeof window !== 'undefined' ? window.submitAi : null;
  const [info, setInfo] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ai) return undefined;
    let alive = true;
    const load = () => ai.models().then((m) => {
      if (!alive) return;
      setInfo(m);
      if (m.download?.downloading) setProgress(m.download.progress);
    }).catch(() => {});
    load();
    const offProgress = ai.onProgress((p) => {
      if (p.phase === 'error') { setError(p.error); setProgress(null); load(); return; }
      if (p.phase === 'cancelled') { setProgress(null); load(); return; }
      setError('');
      setProgress(p.phase === 'done' ? null : p);
      if (p.phase === 'done') load();
    });
    const offStatus = ai.onStatus(() => load());
    return () => { alive = false; offProgress(); offStatus(); };
  }, [ai]);

  if (!ai || !info) return null;

  const install = async (id) => {
    setError('');
    const result = await ai.install(id);
    if (!result.ok) setError(result.error);
  };

  return (
    <div className="lm" aria-label="On-device AI model">
      <div className="lm-head">
        <strong>On-device model</strong>
        <span className={`lm-state lm-state--${info.ai.status}`}>{info.ai.status === 'ready' ? 'Running' : info.ai.status}</span>
      </div>
      <p className="lm-note">
        This computer has {info.ramGb} GB of memory. Larger models answer better but need more memory.
        Downloads are verified (SHA-256) and resume if interrupted.
      </p>
      <ul className="lm-list">
        {info.models.map((m) => {
          const active = m.id === info.active;
          const busy = progress && progress.id === m.id;
          return (
            <li key={m.id} className={`lm-item${active ? ' is-active' : ''}`}>
              <div className="lm-main">
                <div className="lm-name">
                  {m.name}
                  {m.id === info.recommended && <span className="lm-tag">Recommended</span>}
                  {active && <span className="lm-tag lm-tag--on">In use</span>}
                </div>
                <div className="lm-sub">
                  <span className="lm-stars" aria-label={`Quality ${m.quality} of 5`}>{'★'.repeat(m.quality || 0)}<span aria-hidden="true">{'★'.repeat(5 - (m.quality || 0))}</span></span>
                  {' '}{m.summary} {m.bundled ? 'Included.' : gb(m.size)} · {m.speed}{!m.fits ? ' · Needs more memory than this PC has.' : ''}
                </div>
                {busy && (
                  <div className="lm-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(progress.percent || 0)}>
                    <span style={{ width: `${Math.min(100, progress.percent || 0)}%` }} />
                    <em>{progress.phase === 'verifying' ? 'Verifying' : `${gb(progress.received)} of ${gb(progress.total)}`} · {Math.floor(progress.percent || 0)}%</em>
                  </div>
                )}
              </div>
              {isAdmin && !active && !busy && (
                <button type="button" className="st-btn st-btn--ghost" disabled={Boolean(progress)} onClick={() => install(m.id)}>
                  {m.installed ? 'Use' : (info.pending === m.id ? 'Resume' : 'Download')}
                </button>
              )}
              {isAdmin && busy && progress.phase === 'downloading' && (
                <button type="button" className="st-btn st-btn--ghost" onClick={() => ai.cancel()}>Pause</button>
              )}
            </li>
          );
        })}
      </ul>
      {info.failedModel && <p className="lm-error">The {info.failedModel} model could not start on this PC, so Emma-i went back to the starter model.</p>}
      {error && <p className="lm-error" role="alert">{error}</p>}
      {info.ai.error && info.ai.status !== 'ready' && <p className="lm-error">{info.ai.error}</p>}
    </div>
  );
}
