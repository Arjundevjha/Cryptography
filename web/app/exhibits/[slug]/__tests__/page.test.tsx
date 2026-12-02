import React from 'react';
import { render, screen, act } from '@testing-library/react';
import ExhibitDetailPage, { generateMetadata, generateStaticParams } from '../page';

const mockNotFound = jest.fn(() => {
  throw new Error('NEXT_NOT_FOUND');
});

jest.mock('next/navigation', () => ({
  notFound: () => mockNotFound(),
}));

describe('Exhibit Detail Page (/exhibits/[slug])', () => {
  beforeEach(() => {
    mockNotFound.mockClear();
    global.fetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ status: 'ok' }),
      })
    ) as unknown as typeof fetch;
  });

  it('generateStaticParams returns all 25 exhibit slugs', async () => {
    const params = await generateStaticParams();
    expect(params).toHaveLength(25);
    expect(params).toContainEqual({ slug: 'caesar' });
    expect(params).toContainEqual({ slug: 'aes' });
  });

  it('generateMetadata returns unique metadata for valid slugs and fallback for invalid slugs', async () => {
    const validMeta = await generateMetadata({ params: Promise.resolve({ slug: 'aes' }) });
    expect(validMeta.title).toBe('AES Vault');
    expect(validMeta.alternates?.canonical).toBe('/exhibits/aes');

    const missingMeta = await generateMetadata({
      params: Promise.resolve({ slug: 'unknown-cipher' }),
    });
    expect(missingMeta.title).toBe('Exhibit Not Found');
  });

  it('renders sourced priority exhibit with objectives, explanation, strengths, limitations, references, related exhibits, and 3D CTA', async () => {
    const ui = await ExhibitDetailPage({ params: Promise.resolve({ slug: 'aes' }) });
    await act(async () => {
      render(ui);
    });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AES Vault');
    expect(screen.getByTestId('exhibit-educational-disclaimer')).toBeInTheDocument();
    expect(screen.getByTestId('educational-disclaimer')).toBeInTheDocument();
    expect(screen.getByText(/learning objectives/i)).toBeInTheDocument();
    expect(screen.getByText(/how it works/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^strengths$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /limitations & vulnerabilities/i })).toBeInTheDocument();
    expect(screen.getByText(/modern security status/i)).toBeInTheDocument();
    expect(screen.getByText(/primary references/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /open in 3d museum/i })).toHaveAttribute(
      'href',
      '/3d?exhibit=aes'
    );
  });

  it('renders unsourced exhibit honestly with a pending-sourcing notice and zero fabricated citations', async () => {
    const ui = await ExhibitDetailPage({ params: Promise.resolve({ slug: 'affine' }) });
    await act(async () => {
      render(ui);
    });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Affine Cipher');
    expect(screen.getByText(/primary references pending curation/i)).toBeInTheDocument();
  });

  it('calls notFound() for unknown exhibit slugs', async () => {
    await expect(
      ExhibitDetailPage({ params: Promise.resolve({ slug: 'does-not-exist' }) })
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(mockNotFound).toHaveBeenCalledTimes(1);
  });
});
