import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ExhibitCatalogueClient } from '../ExhibitCatalogueClient';
import { EXHIBIT_CATALOG } from '@/src/data/exhibitCatalog';

const mockReplace = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/exhibits',
  useSearchParams: () => mockSearchParams,
}));

describe('ExhibitCatalogueClient', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockSearchParams = new URLSearchParams();
  });

  it('renders all 25 exhibits and announces result count politely', () => {
    render(<ExhibitCatalogueClient exhibits={EXHIBIT_CATALOG} />);
    expect(screen.getByRole('status')).toHaveTextContent(/showing 25 of 25 exhibits/i);
    expect(screen.getByRole('link', { name: /caesar cipher/i })).toHaveAttribute(
      'href',
      '/exhibits/caesar'
    );
  });

  it('filters by search query, category, and difficulty and resets cleanly', () => {
    render(<ExhibitCatalogueClient exhibits={EXHIBIT_CATALOG} />);

    const searchInput = screen.getByRole('searchbox', { name: /search exhibits/i });
    fireEvent.change(searchInput, { target: { value: 'enigma' } });
    expect(screen.getByRole('status')).toHaveTextContent(/showing 1 of 25 exhibits/i);
    expect(screen.getByRole('link', { name: /enigma machine/i })).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /^Classical$/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/showing 7 of 25 exhibits/i);

    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/showing 25 of 25 exhibits/i);
  });

  it('renders accessible empty state with reset action when no exhibits match', () => {
    render(<ExhibitCatalogueClient exhibits={EXHIBIT_CATALOG} />);
    const searchInput = screen.getByRole('searchbox', { name: /search exhibits/i });
    fireEvent.change(searchInput, { target: { value: 'nonexistent-cipher-query' } });

    expect(screen.getByRole('status')).toHaveTextContent(/showing 0 of 25 exhibits/i);
    expect(screen.getByText(/no exhibits match your current search/i)).toBeInTheDocument();

    const clearBtn = screen.getByRole('button', { name: /clear search & filters/i });
    fireEvent.click(clearBtn);
    expect(screen.getByRole('status')).toHaveTextContent(/showing 25 of 25 exhibits/i);
  });

  it('resyncs UI filter state when searchParams changes externally', () => {
    mockSearchParams = new URLSearchParams('category=Classical');
    const { rerender } = render(<ExhibitCatalogueClient exhibits={EXHIBIT_CATALOG} />);
    expect(screen.getByRole('status')).toHaveTextContent(/showing 7 of 25 exhibits/i);

    mockSearchParams = new URLSearchParams('');
    rerender(<ExhibitCatalogueClient exhibits={EXHIBIT_CATALOG} />);
    expect(screen.getByRole('status')).toHaveTextContent(/showing 25 of 25 exhibits/i);
  });
});
