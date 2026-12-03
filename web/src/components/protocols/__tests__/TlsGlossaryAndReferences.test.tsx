import fs from 'fs';
import path from 'path';
import { render, screen, within } from '@testing-library/react';
import Tls13ProtocolPage from '@/app/protocols/tls-1-3/page';
import { TlsGlossaryAndReferences } from '../TlsGlossaryAndReferences';
import { TLS13_GLOSSARY, TLS13_REFERENCES } from '@/src/data/tls13Walkthrough';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';

describe('TlsGlossaryAndReferences & /protocols/tls-1-3 integration (ARJ-25)', () => {
  it('renders all 7 TLS 1.3 glossary terms with RFC 8446 citations and canonical exhibit links', () => {
    render(<TlsGlossaryAndReferences />);

    expect(TLS13_GLOSSARY).toHaveLength(7);

    for (const entry of TLS13_GLOSSARY) {
      const card = screen.getByTestId(`tls-glossary-term-${entry.id}`);
      expect(within(card).getByRole('heading', { level: 4, name: entry.term })).toBeInTheDocument();
      expect(within(card).getByText(entry.rfcSection)).toBeInTheDocument();
      expect(within(card).getByText(entry.shortDefinition)).toBeInTheDocument();
      expect(within(card).getByText(entry.detailedNote)).toBeInTheDocument();

      for (const exhibitId of entry.relatedExhibitIds) {
        const exhibit = EXHIBIT_CATALOG.find((item) => item.id === exhibitId);
        expect(exhibit).toBeDefined();
        const link = within(card).getByRole('link', { name: new RegExp(exhibit!.name, 'i') });
        expect(link).toHaveAttribute('href', `/exhibits/${exhibit!.slug}`);
      }
    }
  });

  it('renders all normative references with HTTPS URLs, safe external link attributes, and accessedAt dates', () => {
    render(<TlsGlossaryAndReferences />);

    const refsSection = screen.getByTestId('tls-references');
    expect(
      within(refsSection).getByRole('heading', {
        level: 3,
        name: /normative references & primary standards/i,
      })
    ).toBeInTheDocument();

    for (const ref of TLS13_REFERENCES) {
      const item = screen.getByTestId(`tls-reference-${ref.id}`);
      expect(within(item).getByText(ref.code)).toBeInTheDocument();
      expect(within(item).getByText(ref.publisher)).toBeInTheDocument();
      expect(within(item).getByText(`Verified ${ref.accessedAt}`)).toBeInTheDocument();
      expect(within(item).getByRole('heading', { level: 4, name: ref.title })).toBeInTheDocument();

      const link = within(item).getByRole('link', { name: new RegExp(`Read ${ref.code}`, 'i') });
      expect(link).toHaveAttribute('href', ref.url);
      expect(ref.url.startsWith('https://')).toBe(true);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('renders TLS 1.3 vs TLS 1.2 and Full 1-RTT vs PSK / 0-RTT protocol comparisons', () => {
    render(<TlsGlossaryAndReferences />);

    const tls12Vs13 = screen.getByTestId('tls-comparison-12-vs-13');
    const tls12Text = tls12Vs13.textContent ?? '';
    expect(tls12Text).toMatch(/static RSA key/i);
    expect(tls12Text).toMatch(/CBC/i);
    expect(tls12Text).toMatch(/RC4/i);
    expect(tls12Text).toMatch(/encrypted handshake/i);
    expect(tls12Text).toMatch(/1-RTT/i);

    const fullVsPsk = screen.getByTestId('tls-comparison-full-vs-psk');
    const pskText = fullVsPsk.textContent ?? '';
    expect(pskText).toMatch(/Full 1-RTT/i);
    expect(pskText).toMatch(/PSK resumption/i);
    expect(pskText).toMatch(/0-RTT/i);
    expect(pskText).toMatch(/replay/i);
    expect(pskText).toMatch(/out of interactive simulation scope/i);
  });

  it('explicitly states educational scope limitations and performs zero fetch calls', () => {
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;

    render(<TlsGlossaryAndReferences />);

    const notice = screen.getByTestId('tls-limitations-notice');
    expect(notice).toHaveTextContent(/educational visualization only/i);
    expect(notice).toHaveTextContent(/not a TLS stack/i);
    expect(notice).toHaveTextContent(/network diagnostic tool/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('integrates into Tls13ProtocolPage with valid heading hierarchy and zero three imports', () => {
    render(<Tls13ProtocolPage />);

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /glossary, protocol comparisons & references/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /core tls 1\.3 glossary/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /protocol comparisons/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /normative references & primary standards/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByTestId('tls-limitations-notice')).toBeInTheDocument();

    const src = fs.readFileSync(
      path.join(__dirname, '..', 'TlsGlossaryAndReferences.tsx'),
      'utf-8'
    );
    expect(src).not.toMatch(/from\s+['"]three['"]/);
    expect(src).not.toMatch(/ThreeMuseumScene/);
    expect(src).not.toMatch(/['"]use client['"]/);
  });
});
