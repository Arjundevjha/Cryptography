import fs from 'fs';
import path from 'path';
import { fireEvent, render, screen, within } from '@testing-library/react';
import Tls13ProtocolPage, { metadata } from '@/app/protocols/tls-1-3/page';
import { TlsHandshakeTimeline } from '../TlsHandshakeTimeline';
import { TLS13_STAGES } from '@/src/data/tls13Walkthrough';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';

describe('TlsHandshakeTimeline & /protocols/tls-1-3 (ARJ-23)', () => {
  it('renders all 7 stages in RFC 8446 order with Previous/Next navigation', () => {
    render(<TlsHandshakeTimeline />);

    expect(screen.getByText('Stage 1 of 7')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: TLS13_STAGES[0].title })
    ).toBeInTheDocument();

    const prevButton = screen.getByRole('button', { name: /previous stage/i });
    const nextButton = screen.getByRole('button', { name: /next stage/i });
    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    const stageNav = screen.getByRole('navigation', { name: /tls 1\.3 handshake stages/i });
    const jumpButtons = within(stageNav).getAllByRole('button');
    expect(jumpButtons).toHaveLength(7);
    expect(jumpButtons[0]).toHaveAttribute('aria-current', 'step');

    for (let i = 1; i < TLS13_STAGES.length; i += 1) {
      fireEvent.click(nextButton);
      expect(screen.getByText(`Stage ${i + 1} of 7`)).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { level: 3, name: TLS13_STAGES[i].title })
      ).toBeInTheDocument();
      expect(jumpButtons[i]).toHaveAttribute('aria-current', 'step');
    }

    expect(nextButton).toBeDisabled();
    expect(prevButton).toBeEnabled();

    fireEvent.click(prevButton);
    expect(screen.getByText('Stage 6 of 7')).toBeInTheDocument();
  });

  it('jumps directly to a selected stage and sets aria-current="step"', () => {
    render(<TlsHandshakeTimeline />);

    const stageNav = screen.getByRole('navigation', { name: /tls 1\.3 handshake stages/i });
    const jumpButtons = within(stageNav).getAllByRole('button');

    fireEvent.click(jumpButtons[4]);

    expect(screen.getByText('Stage 5 of 7')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: TLS13_STAGES[4].title })
    ).toBeInTheDocument();
    expect(jumpButtons[4]).toHaveAttribute('aria-current', 'step');
    expect(jumpButtons[0]).not.toHaveAttribute('aria-current', 'step');
  });

  it('toggles between Simplified Overview and Detailed Protocol while preserving the current stage', () => {
    render(<TlsHandshakeTimeline />);

    const stageNav = screen.getByRole('navigation', { name: /tls 1\.3 handshake stages/i });
    const jumpButtons = within(stageNav).getAllByRole('button');
    fireEvent.click(jumpButtons[2]);

    const targetStage = TLS13_STAGES[2];
    expect(screen.getByText('Stage 3 of 7')).toBeInTheDocument();
    expect(screen.getByText(targetStage.simplifiedSummary)).toBeInTheDocument();
    expect(screen.queryByText(targetStage.detailedExplanation)).not.toBeInTheDocument();

    const simplifiedBtn = screen.getByRole('button', { name: /simplified overview/i });
    const detailedBtn = screen.getByRole('button', { name: /detailed protocol/i });
    expect(simplifiedBtn).toHaveAttribute('aria-pressed', 'true');
    expect(detailedBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(detailedBtn);

    expect(screen.getByText('Stage 3 of 7')).toBeInTheDocument();
    expect(detailedBtn).toHaveAttribute('aria-pressed', 'true');
    expect(simplifiedBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(targetStage.detailedExplanation)).toBeInTheDocument();
    expect(screen.queryByText(targetStage.simplifiedSummary)).not.toBeInTheDocument();
  });

  it('displays illustrative synthetic payload notice, payload fields, and canonical /exhibits/[slug] links with zero fetch calls', () => {
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;

    render(<TlsHandshakeTimeline />);

    expect(
      screen.getByText(/illustrative synthetic example — not wire-compatible/i)
    ).toBeInTheDocument();

    const firstStage = TLS13_STAGES[0];
    for (const field of firstStage.conceptualPayload.fields) {
      expect(screen.getByText(field.name)).toBeInTheDocument();
    }

    for (const exhibitId of firstStage.relatedExhibitIds) {
      const exhibit = EXHIBIT_CATALOG.find((e) => e.id === exhibitId);
      expect(exhibit).toBeDefined();
      const link = screen.getByRole('link', {
        name: new RegExp(exhibit!.name, 'i'),
      });
      expect(link).toHaveAttribute('href', `/exhibits/${exhibit!.slug}`);
    }

    fireEvent.click(screen.getByRole('button', { name: /next stage/i }));
    fireEvent.click(screen.getByRole('button', { name: /detailed protocol/i }));
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('renders Tls13ProtocolPage with bare metadata, main landmark, educational notice, active nav link, and zero three imports', () => {
    expect(metadata.title).toBe('TLS 1.3 Protocol Walkthrough');
    expect(metadata.alternates?.canonical).toBe('/protocols/tls-1-3');

    render(<Tls13ProtocolPage />);

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main-content');
    expect(
      screen.getByRole('heading', { level: 1, name: /tls 1\.3 protocol walkthrough/i })
    ).toBeInTheDocument();
    expect(screen.getByTestId('tls-educational-notice')).toBeInTheDocument();

    const primaryNav = screen.getByRole('navigation', { name: /primary/i });
    const protocolsNavLink = within(primaryNav).getByRole('link', { name: /^protocols$/i });
    expect(protocolsNavLink).toHaveAttribute('href', '/protocols');
    expect(protocolsNavLink).toHaveAttribute('aria-current', 'page');

    const files = [
      path.join(__dirname, '..', 'TlsHandshakeTimeline.tsx'),
      path.join(__dirname, '..', '..', '..', '..', 'app', 'protocols', 'tls-1-3', 'page.tsx'),
    ];
    for (const file of files) {
      const src = fs.readFileSync(file, 'utf-8');
      expect(src).not.toMatch(/from\s+['"]three['"]/);
      expect(src).not.toMatch(/ThreeMuseumScene/);
    }
  });
});
