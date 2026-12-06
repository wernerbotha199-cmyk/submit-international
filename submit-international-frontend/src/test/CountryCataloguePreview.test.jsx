import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CountryCataloguePreview from '../pages/CountryCataloguePreview';

const apiMock = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('../services/api', () => ({ default: apiMock }));

describe('public country catalogue preview', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('displays the first five profiles as research drafts with clear limitations', async () => {
    apiMock.get.mockResolvedValue({
      data: {
        disclaimer: 'Research previews only. Not verified legal advice.',
        data: ['DZ', 'AO', 'BJ', 'BW', 'BF'].map((code) => ({
          code,
          name: `${code} profile`,
          region: 'Africa',
          verificationStatus: 'research-draft',
          operationallyEnabled: false,
          topics: [{ label: 'Business formation', status: 'research in progress' }],
          registrationAuthorities: [],
        })),
      },
    });

    render(<MemoryRouter><CountryCataloguePreview /></MemoryRouter>);
    expect(await screen.findByText('DZ profile')).toBeInTheDocument();
    for (const code of ['AO', 'BJ', 'BW', 'BF']) expect(screen.getByText(`${code} profile`)).toBeInTheDocument();
    expect(screen.getAllByText('Research draft')).toHaveLength(5);
    expect(screen.getAllByText(/operational submissions disabled/i)).toHaveLength(5);
    expect(screen.getByText(/not verified legal advice/i)).toBeInTheDocument();
    expect(apiMock.get).toHaveBeenCalledWith('/regions/country-preview');
  });
});
