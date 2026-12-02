import { render, screen, act } from '@testing-library/react';
import React from 'react';
import Home from './page';
import { ApiStatusDot } from '@/src/components/museum/hud/ApiStatusDot';

describe('Cryptography Museum 2D Homepage (ARJ-10)', () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ status: 'ok' }),
      })
    ) as unknown as typeof fetch;
  });

  it('renders accessible 2D landing page with Explore in 3D and Browse Exhibits CTAs and no canvas', async () => {
    await act(async () => {
      render(<Home />);
    });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/cryptography museum/i);
    expect(screen.getByRole('link', { name: /explore in 3d/i })).toHaveAttribute('href', '/3d');
    expect(screen.getByRole('link', { name: /browse exhibits/i })).toHaveAttribute(
      'href',
      '/exhibits'
    );
    expect(screen.getByTestId('educational-disclaimer')).toBeInTheDocument();
    expect(screen.getByTestId('api-status-dot')).toBeInTheDocument();
    expect(document.querySelector('canvas')).toBeNull();
  });

  it('renders ApiStatusDot with correct data-testid', async () => {
    await act(async () => {
      render(<ApiStatusDot />);
    });

    expect(screen.getByTestId('api-status-dot')).toBeInTheDocument();
  });
});
