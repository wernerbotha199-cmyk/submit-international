import { create } from 'zustand';
import api from '../services/api';

const initialState = {
  user: null,
  isAuthenticated: false,
  authInitialized: false,
  loading: false,
  error: null,
};

function messageFrom(error, fallback) {
  return error.response?.data?.error?.message
    || error.response?.data?.message
    || error.message
    || fallback;
}

export const useAuthStore = create((set) => ({
  ...initialState,

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      set({
        user: data.user,
        isAuthenticated: true,
        authInitialized: true,
        loading: false,
        error: null,
      });
      return data;
    } catch (error) {
      const errorMessage = messageFrom(error, 'Login failed');
      localStorage.removeItem('token');
      set({ loading: false, authInitialized: true, error: errorMessage, isAuthenticated: false, user: null });
      throw error;
    }
  },

  register: async (userData) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', {
        email: userData.email,
        password: userData.password,
        fullName: `${userData.firstName} ${userData.lastName}`.trim(),
        companyName: userData.companyName,
        countryCode: userData.countryCode || 'ZA',
        locale: userData.locale || 'en-ZA',
      });
      localStorage.setItem('token', data.token);
      set({
        user: data.user,
        isAuthenticated: true,
        authInitialized: true,
        loading: false,
        error: null,
      });
      return data;
    } catch (error) {
      const errorMessage = messageFrom(error, 'Registration failed');
      localStorage.removeItem('token');
      set({ loading: false, authInitialized: true, error: errorMessage, isAuthenticated: false, user: null });
      throw error;
    }
  },

  updatePreferences: async (countryCode, locale) => {
    const { data } = await api.put('/auth/preferences', { countryCode, locale });
    const current = useAuthStore.getState().user || {};
    const user = { ...current, ...(data.data || {}) };
    set({ user });
    return user;
  },

  completeOnboarding: async (companyDetails = {}) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.put('/auth/onboarding', companyDetails);
      const current = useAuthStore.getState().user || {};
      const user = { ...current, ...(data.data || {}), onboardingComplete: true };
      if (data.token) localStorage.setItem('token', data.token);
      set({ user, loading: false, error: null });
      return user;
    } catch (error) {
      const errorMessage = messageFrom(error, 'Could not save your onboarding details');
      set({ loading: false, error: errorMessage });
      throw error;
    }
  },

  logout: () => {
    if (localStorage.getItem('token')) {
      const token = localStorage.getItem('token');
      const request = api.post('/auth/logout', null, { headers: { Authorization: `Bearer ${token}` } });
      if (request?.catch) void request.catch(() => {});
    }
    localStorage.removeItem('token');
    set({ ...initialState, authInitialized: true });
  },

  fetchUser: async () => {
    if (!localStorage.getItem('token')) {
      set({ ...initialState, authInitialized: true });
      return null;
    }
    set({ loading: true, error: null });
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data, isAuthenticated: true, authInitialized: true, loading: false, error: null });
      return data;
    } catch (error) {
      localStorage.removeItem('token');
      set({
        user: null,
        isAuthenticated: false,
        authInitialized: true,
        loading: false,
        error: messageFrom(error, 'Session expired'),
      });
      return null;
    }
  },

  clearError: () => set({ error: null }),
}));
