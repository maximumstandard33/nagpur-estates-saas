import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { AuthProvider } from '@/context/AuthContext';
import { ShortlistProvider } from '@/context/ShortlistContext';
import { StorefrontPage } from '@/pages/StorefrontPage';

vi.mock('@/lib/supabase', () => ({
  isSupabaseConfigured: () => false,
  supabase: null,
}));

describe('StorefrontPage', () => {
  it('renders Nagpur residences and filters by search query', async () => {
    render(
      <ToastProvider>
        <AuthProvider>
          <ShortlistProvider>
            <MemoryRouter>
              <StorefrontPage />
            </MemoryRouter>
          </ShortlistProvider>
        </AuthProvider>
      </ToastProvider>,
    );

    expect(await screen.findAllByText('Banyan Crest Residences')).not.toHaveLength(0);
    expect(screen.getByText('Aurelia Terraces')).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/Search properties/i);
    fireEvent.change(searchInput, { target: { value: 'MIHAN' } });

    expect(screen.getByText('Vindhya Courtyard Villa')).toBeInTheDocument();
    expect(screen.queryByText('Aurelia Terraces')).not.toBeInTheDocument();
  });
});
