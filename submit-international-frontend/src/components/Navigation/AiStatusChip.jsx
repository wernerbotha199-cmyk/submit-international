import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

// Live state of the on-device Emma-i model in the desktop app (window.submitAi comes from the
// Electron preload). In a browser build there is no local model, so nothing is shown.
const LABELS = {
  ready: 'Emma-i ready',
  starting: 'Emma-i loading',
  restarting: 'Emma-i restarting',
  stopped: 'Emma-i stopped',
  failed: 'Emma-i needs attention',
  missing: 'Emma-i not installed',
};

export default function AiStatusChip() {
  const ai = typeof window !== 'undefined' ? window.submitAi : null;
  const [status, setStatus] = useState(null);
  const [download, setDownload] = useState(null);

  useEffect(() => {
    if (!ai) return undefined;
    let alive = true;
    ai.status().then((s) => alive && setStatus(s)).catch(() => {});
    ai.models().then((m) => alive && m.download?.downloading && setDownload(m.download.progress)).catch(() => {});
    const offStatus = ai.onStatus((s) => setStatus(s));
    const offProgress = ai.onProgress((p) => setDownload(['downloading', 'verifying'].includes(p.phase) ? p : null));
    return () => { alive = false; offStatus(); offProgress(); };
  }, [ai]);

  if (!ai || !status) return null;
  const state = status.status === 'ready' ? 'ok' : ['failed', 'missing', 'stopped'].includes(status.status) ? 'bad' : 'busy';
  const detail = download
    ? `${download.phase === 'verifying' ? 'Verifying' : 'Downloading'} upgrade ${Math.floor(download.percent || 0)}%`
    : status.modelName;
  return (
    <Link to="/settings#ai" className={`ai-chip ai-chip--${state}`} title={status.error || `${LABELS[status.status] || status.status}: ${status.modelName}`}>
      <span className="ai-chip__dot" aria-hidden="true" />
      <span className="ai-chip__label">{LABELS[status.status] || 'Emma-i'}</span>
      {detail && <span className="ai-chip__detail">{detail}</span>}
    </Link>
  );
}
