// Interface translation for all supported languages.
// Components call t('English text'). Strings not yet known for the active locale are
// collected, sent to /api/i18n/translate in batches (machine-translated once on the server
// and cached there), and stored in localStorage so later visits render translated at once.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import api from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { isRtlLocale } from './africaLocales';

const I18nContext = createContext({ locale: 'en-ZA', t: (text) => text, status: 'idle' });
const storageKey = (locale) => `submit.i18n.v1.${locale}`;

function interpolate(text, vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, key) => (vars[key] !== undefined ? String(vars[key]) : match));
}

function loadCache(locale) {
  try { return JSON.parse(localStorage.getItem(storageKey(locale)) || '{}'); } catch { return {}; }
}

export function I18nProvider({ children }) {
  const locale = useAuthStore((state) => state.user?.preferredLocale) || 'en-ZA';
  const signedIn = useAuthStore((state) => state.isAuthenticated);
  const english = locale.startsWith('en');
  const [dictionary, setDictionary] = useState(() => (english ? {} : loadCache(locale)));
  const [status, setStatus] = useState('idle');
  const pending = useRef(new Set());
  const requested = useRef(new Set());
  const timer = useRef(null);
  const dictRef = useRef(dictionary);
  dictRef.current = dictionary;

  useEffect(() => {
    setDictionary(english ? {} : loadCache(locale));
    pending.current = new Set();
    requested.current = new Set();
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtlLocale(locale) ? 'rtl' : 'ltr';
  }, [locale, english]);

  const flush = useCallback(async () => {
    timer.current = null;
    if (english || !signedIn || !pending.current.size) return;
    const strings = [...pending.current].slice(0, 300);
    strings.forEach((s) => { pending.current.delete(s); requested.current.add(s); });
    setStatus('translating');
    try {
      const { data } = await api.post('/i18n/translate', { locale, strings });
      const translations = data.translations || {};
      setDictionary((current) => {
        const next = { ...current, ...translations };
        try { localStorage.setItem(storageKey(locale), JSON.stringify(next)); } catch { /* storage full */ }
        return next;
      });
      // Strings the server could not translate yet (e.g. AI quota) are retried on a later visit.
      setStatus(data.complete ? 'ready' : 'partial');
    } catch {
      setStatus('partial');
    }
    if (pending.current.size) timer.current = setTimeout(flush, 300);
  }, [english, signedIn, locale]);

  const t = useCallback((text, vars) => {
    if (typeof text !== 'string' || !text) return text;
    if (english) return interpolate(text, vars);
    const translated = dictionary[text];
    if (translated) return interpolate(translated, vars);
    if (!requested.current.has(text) && !pending.current.has(text)) {
      pending.current.add(text);
      if (!timer.current) timer.current = setTimeout(flush, 500);
    }
    return interpolate(text, vars);
  }, [english, dictionary, flush]);

  // Page-wide translation: text rendered without t() (most pages) is translated in place.
  // Only the text node's value is changed, never the DOM structure, so React keeps working;
  // when React writes English again the observer translates it again.
  useEffect(() => {
    if (english || !signedIn || typeof document === 'undefined') return undefined;
    const outputs = new WeakMap();
    const attrOutputs = new WeakMap();
    const ATTRS = ['placeholder', 'title', 'aria-label'];
    const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'NOSCRIPT', 'svg']);
    const translatedValues = () => new Set(Object.values(dictRef.current));
    let known = translatedValues();
    const translatable = (text) => text.length >= 2 && text.length <= 600 && /\p{L}{2}/u.test(text)
      && !/^[A-Z0-9_-]{2,4}$/.test(text) && !/^\S+@\S+\.\S+$/.test(text) && !/^https?:\/\//.test(text);
    const skipped = (el) => !el || SKIP_TAGS.has(el.tagName) || el.isContentEditable
      || Boolean(el.closest('[translate="no"],[data-i18n-skip]'));
    const lookup = (source) => {
      const hit = dictRef.current[source];
      if (hit) return hit;
      if (!known.has(source) && !requested.current.has(source) && !pending.current.has(source)) {
        pending.current.add(source);
        if (!timer.current) timer.current = setTimeout(flush, 500);
      }
      return null;
    };
    const doText = (node) => {
      const raw = node.nodeValue;
      if (!raw || outputs.get(node) === raw) return;
      const source = raw.trim();
      if (!translatable(source) || known.has(source) || skipped(node.parentElement)) return;
      const hit = lookup(source);
      if (!hit) return;
      const out = raw.replace(source, hit);
      outputs.set(node, out);
      node.nodeValue = out;
    };
    const doAttrs = (el) => {
      if (skipped(el) && el.tagName !== 'TEXTAREA') return;
      let record = attrOutputs.get(el);
      for (const attr of ATTRS) {
        const raw = el.getAttribute?.(attr);
        if (!raw || record?.[attr] === raw) continue;
        const source = raw.trim();
        if (!translatable(source) || known.has(source)) continue;
        const hit = lookup(source);
        if (!hit) continue;
        record = { ...(record || {}), [attr]: hit };
        attrOutputs.set(el, record);
        el.setAttribute(attr, hit);
      }
    };
    const walk = (root) => {
      if (!root) return;
      if (root.nodeType === Node.TEXT_NODE) { doText(root); return; }
      if (root.nodeType !== Node.ELEMENT_NODE || skipped(root)) return;
      doAttrs(root);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.nodeType === Node.TEXT_NODE) doText(node); else doAttrs(node);
      }
    };
    const root = document.getElementById('root') || document.body;
    walk(root);
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    const rewalk = () => { known = translatedValues(); walk(root); };
    window.addEventListener('submit:i18n-updated', rewalk);
    return () => { observer.disconnect(); window.removeEventListener('submit:i18n-updated', rewalk); };
  }, [english, signedIn, flush]);

  // After new translations arrive, re-run the page translator over what is on screen.
  useEffect(() => {
    if (!english) window.dispatchEvent(new Event('submit:i18n-updated'));
  }, [dictionary, english]);

  const value = useMemo(() => ({ locale, t, status }), [locale, t, status]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

export function useT() {
  return useContext(I18nContext).t;
}
