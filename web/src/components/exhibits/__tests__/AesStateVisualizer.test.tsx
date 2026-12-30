import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { AesStateVisualizer } from '../AesStateVisualizer';

describe('AesStateVisualizer', () => {
  it('renders the NIST FIPS 197 Appendix B preset with verified ciphertext and Round 1 SubBytes state', () => {
    render(<AesStateVisualizer />);

    expect(
      screen.getByRole('heading', { name: /inside the block: aes-128 state matrix/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId('kat-verified-badge')).toBeInTheDocument();
    expect(screen.getByTestId('aes-ciphertext-output')).toHaveTextContent(
      '3925841d02dc09fbdc118597196a0b32'
    );
    expect(screen.getByTestId('aes-step-status')).toHaveTextContent('Round 1 — SubBytes');
    // FIPS 197 Round 1 SubBytes cell (0,0) = d4 (from 19)
    expect(screen.getByTestId('state-cell-0-0')).toHaveTextContent('d4');
    expect(screen.getByTestId('aes-cell-inspector')).toHaveTextContent('S-Box[row 0x1][col 0x9]');
  });

  it('steps through ShiftRows, MixColumns, and AddRoundKey with live cell breakdowns', () => {
    render(<AesStateVisualizer />);

    // Next -> Round 1 ShiftRows
    fireEvent.click(screen.getByRole('button', { name: /next step/i }));
    expect(screen.getByTestId('aes-step-status')).toHaveTextContent('Round 1 — ShiftRows');
    // Cell (1, 0) in Round 1 ShiftRows should be bf
    expect(screen.getByTestId('state-cell-1-0')).toHaveTextContent('bf');

    // Next -> Round 1 MixColumns
    fireEvent.click(screen.getByRole('button', { name: /next step/i }));
    expect(screen.getByTestId('aes-step-status')).toHaveTextContent('Round 1 — MixColumns');
    expect(screen.getByTestId('state-cell-0-0')).toHaveTextContent('04');
    expect(screen.getByTestId('aes-cell-inspector')).toHaveTextContent('02·d4 ⊕ 03·bf ⊕ 01·5d ⊕ 01·30');

    // Next -> Round 1 AddRoundKey
    fireEvent.click(screen.getByRole('button', { name: /next step/i }));
    expect(screen.getByTestId('aes-step-status')).toHaveTextContent('Round 1 — AddRoundKey');
    expect(screen.getByTestId('state-cell-0-0')).toHaveTextContent('a4');
    expect(screen.getByText(/expanded round key/i)).toBeInTheDocument();
  });

  it('supports switching to Avalanche Mode and shows live Hamming distance across rounds', () => {
    render(<AesStateVisualizer />);

    fireEvent.click(screen.getByRole('button', { name: /avalanche mode/i }));
    expect(screen.getByText(/single-bit perturbation/i)).toBeInTheDocument();
    expect(screen.getByTestId('avalanche-hamming-readout')).toBeInTheDocument();

    // Reset to step 0 (Input): exactly 1 bit differs
    fireEvent.click(screen.getByRole('button', { name: /reset to input state/i }));
    expect(screen.getByTestId('avalanche-hamming-readout')).toHaveTextContent('1 / 128 bits (0.8%)');

    // Jump to Round 10: avalanche should have diffused across many bits
    fireEvent.click(screen.getByRole('tab', { name: 'R10' }));
    const readoutText = screen.getByTestId('avalanche-hamming-readout').textContent ?? '';
    const match = readoutText.match(/^(\d+)\s*\/\s*128/);
    expect(match).not.toBeNull();
    expect(Number(match![1])).toBeGreaterThan(40);
  });

  it('switches presets and validates malformed hex input gracefully', () => {
    render(<AesStateVisualizer />);

    fireEvent.click(screen.getByRole('button', { name: /fips 197 appendix c\.1/i }));
    expect(screen.getByTestId('aes-ciphertext-output')).toHaveTextContent(
      '69c4e0d86a7b0430d8cdb78070b4c55a'
    );

    const ptInput = screen.getByLabelText(/plaintext block/i);
    fireEvent.change(ptInput, { target: { value: 'zzzz' } });
    expect(screen.getByText(/enter exactly 32 hexadecimal characters/i)).toBeInTheDocument();
    // Last valid ciphertext remains rendered without crashing
    expect(screen.getByTestId('aes-ciphertext-output')).toHaveTextContent(
      '69c4e0d86a7b0430d8cdb78070b4c55a'
    );
  });
});
