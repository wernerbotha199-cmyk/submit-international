import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { useAuthStore } from '../stores/authStore';

// Mock the api to prevent import errors
vi.mock('../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn() },
}));

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render children when authenticated', () => {
    useAuthStore.setState({ isAuthenticated: true, authInitialized: true, user: { onboardingComplete: true } });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<ProtectedRoute><div data-testid="protected-content">Secret Content</div></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });

  it('should redirect to login when not authenticated', () => {
    useAuthStore.setState({ isAuthenticated: false, authInitialized: true });

    const { container } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<ProtectedRoute><div data-testid="protected-content">Secret Content</div></ProtectedRoute>} />
          <Route path="/login" element={<div data-testid="login-content">Login</div>} />
        </Routes>
      </MemoryRouter>
    );

    // Content should not be rendered
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });

  it('waits for session validation before deciding whether to redirect', () => {
    useAuthStore.setState({ isAuthenticated: false, authInitialized: false });
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<ProtectedRoute><div data-testid="protected-content">Secret Content</div></ProtectedRoute>} />
          <Route path="/login" element={<div data-testid="login-content">Login</div>} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole('status')).toHaveTextContent(/checking your account/i);
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });

  it('routes incomplete accounts to onboarding', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      authInitialized: true,
      user: { onboardingComplete: false },
    });
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/dashboard" element={<ProtectedRoute><div data-testid="protected-content">Secret Content</div></ProtectedRoute>} />
          <Route path="/onboarding" element={<div data-testid="onboarding-content">Onboarding</div>} />
          <Route path="/login" element={<div data-testid="login-content">Login</div>} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
    expect(screen.getByTestId('onboarding-content')).toBeInTheDocument();
  });
});
