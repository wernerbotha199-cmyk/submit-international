import { create } from 'zustand';
import api from '../services/api';

const asText = (v) => (typeof v === 'string' ? v : v?.message || (v ? JSON.stringify(v) : ''));
const message = (err) => asText(err.response?.data?.message) || asText(err.response?.data?.error) || err.message;

// Emma-i runs on any OpenAI-compatible provider; the primary answers first, others are fallbacks.
export const useSettingsStore = create((set) => ({
  ai: null,            // { model, temperature, maxTokens, configured, keySource, keyHint, updatedAt }
  defaultModel: 'gemma-4-31b-it',
  models: [],
  modelsProvider: null,
  modelsError: null,
  loading: false,
  saving: false,
  testing: false,
  error: null,
  testResult: null,

  fetchSettings: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get('/ai-settings');
      set({ ai: data.settings, defaultModel: data.defaultModel || 'gemma-4-31b-it', loading: false });
    } catch (err) {
      set({ error: message(err), loading: false });
    }
  },

  fetchModels: async (provider) => {
    try {
      const { data } = await api.get('/ai-settings/models', { params: provider ? { provider } : {} });
      set({ models: data.models || [], modelsProvider: provider || null, modelsError: null });
    } catch (err) {
      set({ modelsError: message(err) });
    }
  },

  saveSettings: async (payload) => {
    set({ saving: true, error: null });
    try {
      const { data } = await api.put('/ai-settings', payload);
      set({ ai: data.settings, saving: false });
      return true;
    } catch (err) {
      set({ error: message(err), saving: false });
      return false;
    }
  },

  testConnection: async (payload = {}) => {
    set({ testing: true, testResult: null });
    try {
      const { data } = await api.post('/ai-settings/test', payload);
      const result = { ok: true, ...data.result };
      set({ testResult: result, testing: false });
      return result;
    } catch (err) {
      const result = { ok: false, message: message(err) };
      set({ testResult: result, testing: false });
      return result;
    }
  },

  clearError: () => set({ error: null }),
}));
