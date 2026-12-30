import fs from 'fs';
import path from 'path';
import { fireEvent, render, screen, within } from '@testing-library/react';
import SignalProtocolPage, { metadata as signalMetadata } from '@/app/protocols/signal/page';
import ProtocolsIndexPage, { metadata as protocolsMetadata } from '@/app/protocols/page';
import { SignalX3dhTimeline } from '../SignalX3dhTimeline';
import { DoubleRatchetSimulator } from '../DoubleRatchetSimulator';
import { SIGNAL_STAGES } from '@/src/data/signalWalkthrough';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';

describe('Signal Protocol Walkthrough & Double Ratchet Simulator', () => {
  it('navigates all 6 X3DH + Double Ratchet stages, toggles detail level, and toggles 3-DH/4-DH OPK', () => {
    render(<SignalX3dhTimeline />);

    expect(screen.getByText('Stage 1 of 6')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: SIGNAL_STAGES[0].title })
    ).toBeInTheDocument();

    const stageNav = screen.getByRole('navigation', { name: /signal protocol stages/i });
    const jumpButtons = within(stageNav).getAllByRole('button');
    expect(jumpButtons).toHaveLength(6);

    // Jump to Stage 2 (X3DH Key Agreement) to inspect 4-DH vs 3-DH toggle
    fireEvent.click(jumpButtons[1]);
    expect(screen.getByText('Stage 2 of 6')).toBeInTheDocument();
    expect(screen.getByTestId('x3dh-dh-matrix')).toBeInTheDocument();
    expect(screen.getByTestId('x3dh-op-DH4')).toBeInTheDocument();

    const opkToggle = screen.getByRole('button', { name: /opk_b available \(4-dh\)/i });
    fireEvent.click(opkToggle);
    expect(screen.queryByTestId('x3dh-op-DH4')).not.toBeInTheDocument();
    expect(screen.getByText(/x3dh calculation matrix \(3 x25519 exchanges\)/i)).toBeInTheDocument();

    // Toggle Detailed Protocol
    const detailedBtn = screen.getByRole('button', { name: /detailed protocol/i });
    fireEvent.click(detailedBtn);
    expect(screen.getByText(SIGNAL_STAGES[1].detailedExplanation)).toBeInTheDocument();

    // Canonical exhibit links exist on the stage
    for (const exhibitId of SIGNAL_STAGES[1].relatedExhibitIds) {
      const exhibit = EXHIBIT_CATALOG.find((e) => e.id === exhibitId);
      expect(exhibit).toBeDefined();
      const link = screen.getByRole('link', { name: new RegExp(exhibit!.name, 'i') });
      expect(link).toHaveAttribute('href', `/exhibits/${exhibit!.slug}`);
    }
  });

  it('demonstrates Symmetric Ratchet, Key Compromise exposure, Forward Secrecy, and DH Ratchet Self-Healing', () => {
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;

    render(<DoubleRatchetSimulator />);

    expect(screen.getByTestId('ratchet-epoch-badge')).toHaveTextContent('DH Epoch 0');
    expect(screen.getByTestId('ratchet-msg-1')).toBeInTheDocument();
    expect(screen.getByTestId('ratchet-msg-2')).toBeInTheDocument();

    // 1. Trigger Key Compromise
    fireEvent.click(screen.getByTestId('toggle-compromise-btn'));
    expect(screen.getByTestId('compromise-status-banner')).toHaveTextContent(
      /key state compromised at epoch 0/i
    );
    expect(screen.getByTestId('ratchet-msg-status-1')).toHaveTextContent(
      /protected \(forward secrecy\)/i
    );
    expect(screen.getByTestId('ratchet-msg-status-2')).toHaveTextContent(
      /protected \(forward secrecy\)/i
    );

    // 2. Send as Alice (same sender -> Symmetric Ratchet only -> Exposed)
    fireEvent.click(screen.getByRole('button', { name: /alice → bob/i }));
    const input = screen.getByLabelText(/message plaintext/i);
    fireEvent.change(input, { target: { value: 'Secret on compromised chain' } });
    fireEvent.click(screen.getByTestId('send-ratchet-message-btn'));

    expect(screen.getByTestId('ratchet-epoch-badge')).toHaveTextContent('DH Epoch 0');
    expect(screen.getByTestId('ratchet-msg-status-3')).toHaveTextContent(/exposed to attacker/i);

    // 3. Send as Bob (turn change -> DH Ratchet fires -> Epoch 1 -> Healed!)
    fireEvent.click(screen.getByRole('button', { name: /bob → alice/i }));
    fireEvent.change(input, { target: { value: 'Fresh ephemeral reply' } });
    fireEvent.click(screen.getByTestId('send-ratchet-message-btn'));

    expect(screen.getByTestId('ratchet-epoch-badge')).toHaveTextContent('DH Epoch 1');
    expect(screen.getByTestId('ratchet-msg-status-4')).toHaveTextContent(
      /healed \(post-compromise security\)/i
    );
    expect(screen.getByTestId('compromise-status-banner')).toHaveTextContent(
      /self-healed at epoch 1/i
    );

    // 4. Reset restores Epoch 0 and 2 starter messages
    fireEvent.click(screen.getByTestId('reset-ratchet-btn'));
    expect(screen.getByTestId('ratchet-epoch-badge')).toHaveTextContent('DH Epoch 0');
    expect(screen.queryByTestId('ratchet-msg-3')).not.toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('renders SignalProtocolPage and ProtocolsIndexPage with metadata, active nav, and zero three imports', () => {
    expect(signalMetadata.title).toBe('Signal Protocol Walkthrough');
    expect(signalMetadata.alternates?.canonical).toBe('/protocols/signal');
    expect(protocolsMetadata.title).toBe('Protocol Wing');
    expect(protocolsMetadata.alternates?.canonical).toBe('/protocols');

    const { unmount } = render(<SignalProtocolPage />);
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(
      screen.getByRole('heading', { level: 1, name: /signal protocol walkthrough/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId('signal-educational-notice')).toBeInTheDocument();
    expect(screen.getByTestId('signal-vs-tls13')).toBeInTheDocument();

    const primaryNav = screen.getByRole('navigation', { name: /primary/i });
    const protocolsNavLink = within(primaryNav).getByRole('link', { name: /^protocols$/i });
    expect(protocolsNavLink).toHaveAttribute('href', '/protocols');
    expect(protocolsNavLink).toHaveAttribute('aria-current', 'page');

    unmount();

    render(<ProtocolsIndexPage />);
    expect(screen.getByRole('heading', { level: 1, name: /protocol wing/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /tls 1\.3 protocol walkthrough/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /signal protocol walkthrough/i })).toBeInTheDocument();

    // ADR-001: Zero `three` imports across all Signal & Protocol Index files
    const files = [
      path.join(__dirname, '..', 'SignalX3dhTimeline.tsx'),
      path.join(__dirname, '..', 'DoubleRatchetSimulator.tsx'),
      path.join(__dirname, '..', 'SignalGlossaryAndReferences.tsx'),
      path.join(__dirname, '..', '..', '..', '..', 'app', 'protocols', 'signal', 'page.tsx'),
      path.join(__dirname, '..', '..', '..', '..', 'app', 'protocols', 'page.tsx'),
    ];
    for (const file of files) {
      const src = fs.readFileSync(file, 'utf-8');
      expect(src).not.toMatch(/from\s+['"]three['"]/);
      expect(src).not.toMatch(/ThreeMuseumScene/);
    }
  });
});
