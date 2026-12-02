import { render, screen } from '@testing-library/react';
import React from 'react';
import ThreeDMuseumPage from './page';

describe('3D Museum Route (/3d)', () => {
  it('renders the 3D Digital Museum canvas shell', () => {
    render(<ThreeDMuseumPage />);
    expect(screen.getByText(/CRYPTOGRAPHY MUSEUM/i)).toBeInTheDocument();
  });
});
