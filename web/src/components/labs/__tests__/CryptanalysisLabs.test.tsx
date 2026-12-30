import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import CryptanalysisLabsPage from '@/app/labs/page';
import { NONCE_REUSE_CASES, SUBSTITUTION_DISPATCHES } from '@/src/lib/cryptanalysis';

describe('Forensic Cryptanalysis Bench (/labs)', () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ status: 'ok' }),
      })
    ) as unknown as typeof fetch;
  });

  it('renders /labs without WebGL canvas and displays cross-links to related exhibits', async () => {
    await act(async () => {
      render(<CryptanalysisLabsPage />);
    });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /forensic cryptanalysis bench/i
    );
    expect(screen.getByTestId('frequency-analysis-lab')).toBeInTheDocument();
    expect(document.querySelector('canvas')).toBeNull();

    // Verify exhibit cross-links
    expect(
      screen.getByRole('link', { name: /monoalphabetic substitution/i })
    ).toHaveAttribute('href', '/exhibits/substitution');
    expect(
      screen.getByRole('link', { name: /one-time pad & chacha20/i })
    ).toHaveAttribute('href', '/exhibits/otp-chacha20');
    expect(screen.getByRole('link', { name: /aes-gcm \(aead\)/i })).toHaveAttribute(
      'href',
      '/exhibits/aes-gcm'
    );
  });

  it('supports interactive substitution mapping, verdigris/vermilion states, and hints in Lab 1', async () => {
    await act(async () => {
      render(<CryptanalysisLabsPage />);
    });

    const dispatch = SUBSTITUTION_DISPATCHES[0];
    const cipherE = dispatch.encryptionKey['E'];

    // Before mapping, cipherE tokens in preview should be unmapped (vermilion)
    const preview = screen.getByTestId('sub-plaintext-preview');
    const unmappedTokens = preview.querySelectorAll(
      `button[data-cipher-letter="${cipherE}"][data-mapped="false"]`
    );
    expect(unmappedTokens.length).toBeGreaterThan(0);

    // Select cipher tile and assign plaintext 'E'
    fireEvent.click(screen.getByTestId(`cipher-tile-${cipherE}`));
    fireEvent.click(screen.getByTestId('plain-chip-E'));

    const mappedTokens = preview.querySelectorAll(
      `button[data-cipher-letter="${cipherE}"][data-mapped="true"]`
    );
    expect(mappedTokens.length).toBe(unmappedTokens.length);
    expect(mappedTokens[0].className).toContain('text-archive-verdigris');

    // Request and apply a forensic hint
    fireEvent.click(screen.getByTestId('sub-hint-button'));
    expect(screen.getByTestId('sub-hint-panel')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('sub-apply-hint-button'));

    // Reset clears mappings back to 0
    fireEvent.click(screen.getByTestId('sub-reset-button'));
    const resetTokens = preview.querySelectorAll(
      `button[data-cipher-letter="${cipherE}"][data-mapped="true"]`
    );
    expect(resetTokens.length).toBe(0);
  });

  it('switches to Lab 2 and recovers readable English when dragging cribs across C1 XOR C2', async () => {
    await act(async () => {
      render(<CryptanalysisLabsPage />);
    });

    fireEvent.click(screen.getByRole('tab', { name: /nonce-reuse crib dragger/i }));
    expect(screen.getByTestId('crib-dragger-lab')).toBeInTheDocument();

    // Default crib "ATTACK" at offset 0 reveals "NEVER "
    expect(screen.getByTestId('crib-recovered-text')).toHaveTextContent('NEVER');

    // Type "NORTHERN" and slide to its true offset -> reveals "CE UNDER"
    const intercept = NONCE_REUSE_CASES[0];
    const northernOffset = intercept.plaintext1.indexOf('NORTHERN');
    fireEvent.change(screen.getByTestId('crib-input'), { target: { value: 'NORTHERN' } });
    fireEvent.change(screen.getByTestId('crib-offset-slider'), {
      target: { value: String(northernOffset) },
    });

    expect(screen.getByTestId('crib-recovered-text')).toHaveTextContent('CE UNDER');
    expect(screen.getByTestId('crib-plausibility-badge')).toHaveTextContent(/readable english/i);

    // Lock the crib into reconstruction
    fireEvent.click(screen.getByTestId('lock-crib-button'));
    expect(screen.getByText(/8 of 56 bytes reconstructed/i)).toBeInTheDocument();
  });
});
