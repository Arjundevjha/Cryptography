import fs from 'fs';
import path from 'path';
import { fireEvent, render, screen, within } from '@testing-library/react';
import Tls13ProtocolPage from '@/app/protocols/tls-1-3/page';
import { TlsKeyScheduleDiagram } from '../TlsKeyScheduleDiagram';
import { TLS13_KEY_SCHEDULE } from '@/src/data/tls13Walkthrough';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';

describe('TlsKeyScheduleDiagram & /protocols/tls-1-3 integration (ARJ-24)', () => {
  it('renders all RFC 8446 §7.1 key schedule nodes and HKDF operations in order', () => {
    render(<TlsKeyScheduleDiagram />);

    const nav = screen.getByRole('navigation', { name: /tls 1\.3 key schedule steps/i });
    const nodeButtons = within(nav).getAllByRole('button');
    expect(nodeButtons).toHaveLength(TLS13_KEY_SCHEDULE.length);
    expect(nodeButtons[0]).toHaveAttribute('aria-current', 'step');

    for (const button of nodeButtons) {
      expect(button).toHaveAttribute('type', 'button');
    }

    const navText = nav.textContent ?? '';
    expect(navText).toContain('Early Secret');
    expect(navText).toContain('Handshake Secret');
    expect(navText).toContain('Handshake Traffic Secrets');
    expect(navText).toContain('Master Secret');
    expect(navText).toContain('Application Traffic Keys & Per-Record IV');
    expect(navText).toContain('HKDF-Extract');
    expect(navText).toContain('Derive-Secret');
    expect(navText).toContain('HKDF-Expand-Label');
  });

  it('updates inspector inputs, transcript context, derived outputs, security property, and RFC citation on node selection', () => {
    render(<TlsKeyScheduleDiagram />);

    const nav = screen.getByRole('navigation', { name: /tls 1\.3 key schedule steps/i });
    const nodeButtons = within(nav).getAllByRole('button');

    expect(screen.getByText(/Step 1 of 5: Early Secret/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: TLS13_KEY_SCHEDULE[0].label })
    ).toBeInTheDocument();

    for (let i = 1; i < TLS13_KEY_SCHEDULE.length; i += 1) {
      const targetNode = TLS13_KEY_SCHEDULE[i];
      fireEvent.click(nodeButtons[i]);

      expect(nodeButtons[i]).toHaveAttribute('aria-current', 'step');
      expect(nodeButtons[i - 1]).not.toHaveAttribute('aria-current', 'step');
      expect(
        screen.getByText(new RegExp(`Step ${i + 1} of ${TLS13_KEY_SCHEDULE.length}: ${targetNode.label}`))
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { level: 3, name: targetNode.label })
      ).toBeInTheDocument();

      for (const input of targetNode.inputs) {
        expect(screen.getByText(input)).toBeInTheDocument();
      }
      expect(screen.getByText(targetNode.transcriptContext)).toBeInTheDocument();
      for (const output of targetNode.derivedOutputs) {
        expect(screen.getByText(output)).toBeInTheDocument();
      }
      expect(screen.getByText(targetNode.securityProperty)).toBeInTheDocument();
      expect(screen.getByText(targetNode.illustrativeValue)).toBeInTheDocument();
    }
  });

  it('explicitly separates cryptographic roles without conflating primitives', () => {
    render(<TlsKeyScheduleDiagram />);

    const rolesSection = screen.getByRole('region', {
      name: /cryptographic role separation in tls 1\.3/i,
    });
    expect(rolesSection).toBeInTheDocument();

    const keyExchangeCard = screen.getByTestId('tls-role-card-key-exchange');
    expect(within(keyExchangeCard).getByText('Key Establishment')).toBeInTheDocument();
    expect(within(keyExchangeCard).getByText('ECDHE')).toBeInTheDocument();
    expect(within(keyExchangeCard).queryByText(/AEAD/i)).not.toBeInTheDocument();

    const keyDerivationCard = screen.getByTestId('tls-role-card-key-derivation');
    expect(within(keyDerivationCard).getByText('Key Derivation')).toBeInTheDocument();
    expect(within(keyDerivationCard).getByText('HKDF')).toBeInTheDocument();

    const authCard = screen.getByTestId('tls-role-card-authentication');
    expect(within(authCard).getByText('Authentication')).toBeInTheDocument();
    expect(within(authCard).getByText('Certificate + CertificateVerify')).toBeInTheDocument();
    expect(within(authCard).queryByText(/Finished HMAC/i)).not.toBeInTheDocument();

    const transcriptCard = screen.getByTestId('tls-role-card-transcript-integrity');
    expect(within(transcriptCard).getByText('Transcript Integrity')).toBeInTheDocument();
    expect(within(transcriptCard).getByText('Finished HMAC')).toBeInTheDocument();

    const aeadCard = screen.getByTestId('tls-role-card-aead-record');
    expect(within(aeadCard).getByText('Record Protection')).toBeInTheDocument();
    expect(within(aeadCard).getByText('AEAD')).toBeInTheDocument();
  });

  it('links to canonical museum exhibits, labels values conceptual/illustrative, and makes zero fetch calls', () => {
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;

    render(<TlsKeyScheduleDiagram />);

    expect(screen.getByTestId('tls-key-schedule-illustrative-notice')).toHaveTextContent(
      /conceptual\/illustrative synthetic examples/i
    );
    expect(screen.getByTestId('tls-key-schedule-illustrative-notice')).toHaveTextContent(
      /not wire-compatible/i
    );

    const requiredExhibitSlugs = [
      'hkdf',
      'rsa-signatures',
      'sha256',
      'hmac-hash',
      'aes-gcm',
    ];
    for (const slug of requiredExhibitSlugs) {
      const exhibit = EXHIBIT_CATALOG.find((entry) => entry.slug === slug);
      expect(exhibit).toBeDefined();
      const links = screen.getAllByRole('link', {
        name: new RegExp(exhibit!.name, 'i'),
      });
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        expect(link).toHaveAttribute('href', `/exhibits/${exhibit!.slug}`);
      }
    }

    const nav = screen.getByRole('navigation', { name: /tls 1\.3 key schedule steps/i });
    const nodeButtons = within(nav).getAllByRole('button');
    fireEvent.click(nodeButtons[2]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('integrates into Tls13ProtocolPage with semantic heading and zero three imports', () => {
    render(<Tls13ProtocolPage />);

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /hkdf key schedule & cryptographic roles/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByTestId('tls-key-schedule-illustrative-notice')).toBeInTheDocument();

    const src = fs.readFileSync(
      path.join(__dirname, '..', 'TlsKeyScheduleDiagram.tsx'),
      'utf-8'
    );
    expect(src).not.toMatch(/from\s+['"]three['"]/);
    expect(src).not.toMatch(/ThreeMuseumScene/);
  });

  it('returns null when provided an empty node list', () => {
    const { container } = render(<TlsKeyScheduleDiagram nodes={[]} />);
    expect(container.firstChild).toBeNull();
  });
});
