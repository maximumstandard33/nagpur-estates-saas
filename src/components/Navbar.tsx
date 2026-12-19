import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Building2, Lock, Menu, Sparkles, X } from 'lucide-react';

interface NavbarProps {
  companyName: string;
  compareCount: number;
  isAuthorized: boolean;
  demoMode: boolean;
  onOpenCompare: () => void;
}

// Top navigation bar shared by StorefrontPage and PropertyDetailPage
export function Navbar({ companyName, compareCount, isAuthorized, demoMode, onOpenCompare }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-canvas/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft transition group-hover:bg-brand-700">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-serif text-xl font-bold leading-none tracking-tight text-ink">
              {companyName}
            </span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
              Nagpur Real Estate Advisory
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <a href="/#residences" className="text-sm font-medium text-muted transition hover:text-ink">
            Residences
          </a>
          <a href="/#corridors" className="text-sm font-medium text-muted transition hover:text-ink">
            Micro-Markets
          </a>
          <a href="/#advisory" className="text-sm font-medium text-muted transition hover:text-ink">
            Advisory
          </a>
          <a href="/#dossier" className="text-sm font-medium text-muted transition hover:text-ink">
            Request Brochure
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          {compareCount > 0 && (
            <button
              type="button"
              onClick={onOpenCompare}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
            >
              <Bookmark className="h-3.5 w-3.5 fill-brand-600 text-brand-600" />
              <span>Compare ({compareCount})</span>
            </button>
          )}

          <Link
            to={isAuthorized ? '/admin' : '/login'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-white px-3.5 py-2 text-xs font-semibold text-ink shadow-soft transition hover:border-brand-300 hover:bg-stonebg"
          >
            {demoMode ? (
              <>
                <Sparkles className="h-3.5 w-3.5 text-brand-600" />
                <span className="hidden sm:inline">Demo Studio</span>
                <span className="sm:hidden">Studio</span>
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 text-muted" />
                <span className="hidden sm:inline">{isAuthorized ? 'Broker Studio' : 'Broker Login'}</span>
                <span className="sm:hidden">Studio</span>
              </>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-ink hover:bg-stonebg md:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-hairline bg-canvas px-4 py-3 md:hidden animate-slide-down">
          <nav className="flex flex-col gap-1">
            <a
              href="/#residences"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-stonebg"
            >
              Residences
            </a>
            <a
              href="/#corridors"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-stonebg"
            >
              Nagpur Micro-Markets
            </a>
            <a
              href="/#advisory"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-stonebg"
            >
              Advisory
            </a>
            <a
              href="/#dossier"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-stonebg"
            >
              Request Brochure
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
