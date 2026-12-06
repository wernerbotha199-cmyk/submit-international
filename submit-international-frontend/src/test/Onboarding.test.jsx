import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Onboarding from '../pages/Onboarding';
import { useAuthStore } from '../stores/authStore';

const apiMock = vi.hoisted(() => ({ put: vi.fn(), post: vi.fn() }));
vi.mock('../services/api', () => ({ default: apiMock }));

describe('workspace onboarding', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    useAuthStore.setState({ user: null, isAuthenticated: false, authInitialized: false, loading: false, error: null });
  });

  it('allows the account owner to skip optional company details and persists completion', async () => {
    useAuthStore.setState({
      user: { id: 'user-1', companyId: 'company-1', companyName: 'Example Co', onboardingComplete: false },
      isAuthenticated: true,
      authInitialized: true,
    });
    apiMock.put.mockResolvedValue({ data: { data: { onboardingComplete: true } } });

    render(<MemoryRouter><Onboarding /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Skip for now' }));

    await waitFor(() => expect(apiMock.put).toHaveBeenCalledWith('/auth/onboarding', {}));
    await waitFor(() => expect(useAuthStore.getState().user.onboardingComplete).toBe(true));
  });
});
