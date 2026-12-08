// Realtime updates: one EventSource per signed-in tab on /api/events. Server events are
// re-dispatched as window "submit:update" events so any component can refetch.
let source = null;
let currentToken = null;
const listeners = new Set();
let status = 'offline';
const statusListeners = new Set();

function setStatus(next) {
  status = next;
  statusListeners.forEach((fn) => fn(next));
}

export function connectRealtime() {
  const token = localStorage.getItem('token');
  if (!token || typeof EventSource === 'undefined') return;
  if (source && token === currentToken) return;
  disconnectRealtime();
  currentToken = token;
  source = new EventSource(`/api/events?token=${encodeURIComponent(token)}`);
  setStatus('connecting');
  source.addEventListener('ready', () => setStatus('live'));
  source.addEventListener('update', (event) => {
    let payload = null;
    try { payload = JSON.parse(event.data); } catch { return; }
    listeners.forEach((fn) => fn(payload));
    window.dispatchEvent(new CustomEvent('submit:update', { detail: payload }));
  });
  source.onerror = () => setStatus(source?.readyState === EventSource.CLOSED ? 'offline' : 'reconnecting');
}

export function disconnectRealtime() {
  if (source) source.close();
  source = null;
  currentToken = null;
  setStatus('offline');
}

export function onRealtime(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function onRealtimeStatus(fn) {
  statusListeners.add(fn);
  fn(status);
  return () => statusListeners.delete(fn);
}
