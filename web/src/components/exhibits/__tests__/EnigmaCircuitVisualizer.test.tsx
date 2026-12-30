import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { EnigmaCircuitVisualizer } from '@/src/components/exhibits/EnigmaCircuitVisualizer';

describe('EnigmaCircuitVisualizer', () => {
  it('renders the archival circuit schematic, 9-hop controls, QWERTZ keyboard, and self-encryption callout', () => {
    render(<EnigmaCircuitVisualizer />);

    expect(
      screen.getByRole('heading', {
        name: /Inside the Mechanism: Live Electrical Signal Path/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Enigma electrical signal path/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId('enigma-hop-inspector')).toBeInTheDocument();
    expect(screen.getByTestId('enigma-self-encrypt-callout')).toHaveTextContent(
      /Why Enigma Can Never Encrypt a Letter to Itself/i
    );
    expect(
      screen.getByRole('button', { name: 'Press Enigma key Q' })
    ).toBeInTheDocument();
  });

  it('enciphers AAAAA to BDZGO and verifies reciprocity in one click', () => {
    render(<EnigmaCircuitVisualizer />);

    const input = screen.getByLabelText(/Message Input/i);
    fireEvent.change(input, { target: { value: 'AAAAA' } });

    expect(screen.getByTestId('enigma-ciphertext-output')).toHaveTextContent('BDZGO');

    fireEvent.click(screen.getByRole('button', { name: /Verify Reciprocity/i }));

    expect(input).toHaveValue('BDZGO');
    expect(screen.getByTestId('enigma-ciphertext-output')).toHaveTextContent('AAAAA');
  });

  it('appends characters when pressing keys on the German QWERTZ keyboard', () => {
    render(<EnigmaCircuitVisualizer />);

    fireEvent.click(screen.getByRole('button', { name: /Clear/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Press Enigma key A' }));

    const input = screen.getByLabelText(/Message Input/i);
    expect(input).toHaveValue('A');
    expect(screen.getByTestId('enigma-ciphertext-output')).toHaveTextContent('B');
  });

  it('demonstrates the double-stepping anomaly when selecting the ADU preset', () => {
    render(<EnigmaCircuitVisualizer />);

    fireEvent.click(
      screen.getByRole('button', { name: /Double-Step Anomaly \(ADU\)/i })
    );

    expect(screen.getByTestId('double-step-indicator')).toHaveTextContent(
      /Double-Step Triggered/i
    );
    expect(screen.getAllByText(/BFX/i).length).toBeGreaterThanOrEqual(1);
  });

  it('updates the hop inspector when clicking a specific hop in the 9-hop strip', () => {
    render(<EnigmaCircuitVisualizer />);

    fireEvent.click(screen.getByRole('button', { name: /5\. UKW-B/i }));
    expect(screen.getByTestId('enigma-hop-inspector')).toHaveTextContent(
      /Hop 5\/9 · Reflector \(UKW-B\)/i
    );
  });

  it('shows an accessible error when invalid plugboard pairs are entered', () => {
    render(<EnigmaCircuitVisualizer />);

    const plugInput = screen.getByLabelText(/Plugboard \(Steckerbrett\)/i);
    fireEvent.change(plugInput, { target: { value: 'AA' } });

    expect(screen.getByRole('alert')).toHaveTextContent(/Cannot connect "A" to itself/i);
  });
});
