import { useEffect, useRef, useState } from 'react';
import { onRealtime, onRealtimeStatus } from '../services/realtime';

// Calls `handler` (debounced) when a realtime event whose type starts with one of `prefixes` arrives.
export function useRealtime(prefixes, handler, delay = 400) {
  const saved = useRef(handler);
  saved.current = handler;
  const key = Array.isArray(prefixes) ? prefixes.join('|') : String(prefixes || '');
  useEffect(() => {
    const list = key ? key.split('|') : [];
    let timer = null;
    const off = onRealtime((event) => {
      if (list.length && !list.some((p) => event.type.startsWith(p))) return;
      clearTimeout(timer);
      timer = setTimeout(() => saved.current(event), delay);
    });
    return () => { off(); clearTimeout(timer); };
  }, [key, delay]);
}

export function useRealtimeStatus() {
  const [status, setStatus] = useState('offline');
  useEffect(() => onRealtimeStatus(setStatus), []);
  return status;
}
