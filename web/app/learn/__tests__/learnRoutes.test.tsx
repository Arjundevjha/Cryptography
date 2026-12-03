import fs from 'fs';
import path from 'path';
import { render, screen } from '@testing-library/react';
import LearnCataloguePage from '../page';
import LearningPathDetailPage, {
  generateMetadata as generatePathMetadata,
  generateStaticParams as generatePathStaticParams,
} from '../[pathSlug]/page';
import LearningStepPage, {
  generateMetadata as generateStepMetadata,
  generateStaticParams as generateStepStaticParams,
} from '../[pathSlug]/[stepSlug]/page';
import LearningPathNotFound from '../[pathSlug]/not-found';

const mockNotFound = jest.fn(() => {
  throw new Error('NEXT_NOT_FOUND');
});

jest.mock('next/navigation', () => ({
  notFound: () => mockNotFound(),
}));

describe('/learn Routes (ARJ-18)', () => {
  beforeEach(() => {
    mockNotFound.mockClear();
  });

  it('renders /learn catalogue with all 3 learning paths', () => {
    render(<LearnCataloguePage />);
    expect(screen.getByRole('heading', { level: 1, name: /guided learning paths/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'History of Secret Writing' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mathematics Behind Cryptography' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Modern Cryptographic Engineering' })).toBeInTheDocument();
  });

  it('renders /learn/[pathSlug] with ordered steps and generates bare metadata', async () => {
    const params = await generatePathStaticParams();
    expect(params).toHaveLength(3);

    const meta = await generatePathMetadata({
      params: Promise.resolve({ pathSlug: 'history-of-secret-writing' }),
    });
    expect(meta.title).toBe('History of Secret Writing');
    expect(meta.alternates?.canonical).toBe('/learn/history-of-secret-writing');

    const ui = await LearningPathDetailPage({
      params: Promise.resolve({ pathSlug: 'history-of-secret-writing' }),
    });
    render(ui);

    expect(screen.getByRole('heading', { level: 1, name: 'History of Secret Writing' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Spartan Scytale: Transposition in Space' })
    ).toBeInTheDocument();
  });

  it('renders /learn/[pathSlug]/[stepSlug] with step navigation and exhibit links', async () => {
    const stepParams = await generateStepStaticParams();
    expect(stepParams).toHaveLength(16);

    const meta = await generateStepMetadata({
      params: Promise.resolve({
        pathSlug: 'mathematics-behind-cryptography',
        stepSlug: 'diffie-hellman',
      }),
    });
    expect(meta.title).toBe(
      'Diffie-Hellman: Key Exchange Over a Public Channel — Mathematics Behind Cryptography'
    );
    expect(meta.alternates?.canonical).toBe(
      '/learn/mathematics-behind-cryptography/diffie-hellman'
    );

    const ui = await LearningStepPage({
      params: Promise.resolve({
        pathSlug: 'mathematics-behind-cryptography',
        stepSlug: 'diffie-hellman',
      }),
    });
    render(ui);

    expect(screen.getByText('Step 2 of 5')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /read exhibit page/i })).toHaveAttribute(
      'href',
      '/exhibits/diffie-hellman'
    );
    expect(screen.getByRole('link', { name: /open 3d lab/i })).toHaveAttribute(
      'href',
      '/3d?exhibit=diffie-hellman'
    );
  });

  it('calls notFound() and sets robots noindex for invalid path or step slugs', async () => {
    const badPathMeta = await generatePathMetadata({
      params: Promise.resolve({ pathSlug: 'unknown-path' }),
    });
    expect(badPathMeta.robots).toEqual({ index: false, follow: true });

    const badStepMeta = await generateStepMetadata({
      params: Promise.resolve({ pathSlug: 'history-of-secret-writing', stepSlug: 'unknown-step' }),
    });
    expect(badStepMeta.robots).toEqual({ index: false, follow: true });

    await expect(
      LearningPathDetailPage({ params: Promise.resolve({ pathSlug: 'unknown-path' }) })
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(mockNotFound).toHaveBeenCalledTimes(1);

    await expect(
      LearningStepPage({
        params: Promise.resolve({ pathSlug: 'history-of-secret-writing', stepSlug: 'unknown-step' }),
      })
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(mockNotFound).toHaveBeenCalledTimes(2);
  });

  it('renders accessible 404 page for LearningPathNotFound', () => {
    render(<LearningPathNotFound />);
    expect(screen.getByRole('heading', { level: 1, name: /learning path not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse all paths/i })).toHaveAttribute('href', '/learn');
  });

  it('imports zero Three.js modules across web/app/learn', () => {
    const files = [
      path.join(__dirname, '..', 'page.tsx'),
      path.join(__dirname, '..', '[pathSlug]', 'page.tsx'),
      path.join(__dirname, '..', '[pathSlug]', 'not-found.tsx'),
      path.join(__dirname, '..', '[pathSlug]', '[stepSlug]', 'page.tsx'),
    ];
    for (const file of files) {
      const src = fs.readFileSync(file, 'utf-8');
      expect(src).not.toMatch(/from\s+['"]three['"]/);
      expect(src).not.toMatch(/ThreeMuseumScene/);
    }
  });
});
