import { create } from 'zustand';
import api from '../services/api';

const message = (err) => err.response?.data?.message || err.response?.data?.error || err.message;

// Emma-i runs on OpenRouter (default: a named free model, with automatic free-model fallback).
export const useSettingsStore = create((set) => ({
  ai: null,            // { model, temperature, maxTokens, configured, keySource, keyHint, updatedAt }
  defaultModel: 'google/gemma-4-31b-it:free',
  models: [],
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
      set({ ai: data.settings, defaultModel: data.defaultModel || 'google/gemma-4-31b-it:free', loading: false });
    } catch (err) {
      set({ error: message(err), loading: false });
    }
  },

  fetchModels: async () => {
    try {
      const { data } = await api.get('/ai-settings/models');
      set({ models: data.models || [], modelsError: null });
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
