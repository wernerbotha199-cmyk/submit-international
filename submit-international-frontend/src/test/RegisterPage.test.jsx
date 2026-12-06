import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

const apiMock = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
}));
vi.mock('../services/api', () => ({
  default: apiMock,
}));

describe('persistent RegisterPage', () => {
  afterEach(() => {
    cleanup();
    vi.resetModules();
    vi.clearAllMocks();
  });

  it('submits registration to the persistent auth endpoint', async () => {
    apiMock.get.mockImplementation((path) => Promise.resolve({
      data: { data: path.endsWith('/countries') ? [
        { code: 'ZA', name: 'South Africa' },
      ] : [] },
    }));
    apiMock.post.mockResolvedValue({
      data: { token: 'signed-jwt-token', user: { id: 'user-1', onboardingComplete: false } },
    });
    const { default: RegisterPage } = await import('../pages/RegisterPage.jsx');

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Ada' } });
    fireEvent.change(screen.getByLabelText('Last Name'), { target: { value: 'Lovelace' } });
    fireEvent.change(screen.getByLabelText('Company Name'), { target: { value: 'Analytical Engines' } });
    fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'StrongPass9' } });
    fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: 'StrongPass9' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));

    await waitFor(() => expect(apiMock.post).toHaveBeenCalledWith('/auth/register', {
      email: 'ada@example.com',
      password: 'StrongPass9',
      fullName: 'Ada Lovelace',
      companyName: 'Analytical Engines',
      countryCode: 'ZA',
      locale: 'en-ZA',
    }));
  });
});
