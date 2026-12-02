import { render, screen, act } from '@testing-library/react';
import React from 'react';
import ThreeDMuseumPage from './page';
import { MuseumCanvas } from '@/src/components/museum/MuseumCanvas';

let mockExhibitParam: string | null = null;

jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockExhibitParam ? `exhibit=${mockExhibitParam}` : ''),
}));

jest.mock('@/src/components/museum/ThreeMuseumScene', () => ({
  __esModule: true,
  default: () => <div data-testid="mock-three-scene" />,
}));

describe('3D Museum Route (/3d)', () => {
  beforeEach(() => {
    mockExhibitParam = null;
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ status: 'ok' }),
      })
    ) as unknown as typeof fetch;
  });

  it('renders the 3D Digital Museum canvas shell', async () => {
    await act(async () => {
      render(<ThreeDMuseumPage />);
    });
    expect(screen.getByText(/CRYPTOGRAPHY MUSEUM/i)).toBeInTheDocument();
  });

  it('deep-links to a specific exhibit when ?exhibit=<slug> is provided', async () => {
    mockExhibitParam = 'caesar';
    await act(async () => {
      render(<MuseumCanvas />);
    });

    expect(screen.getByTestId('exhibit-caesar')).toBeInTheDocument();
  });
});
