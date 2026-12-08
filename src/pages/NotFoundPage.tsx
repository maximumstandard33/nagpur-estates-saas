import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="max-w-md rounded-2xl border border-hairline bg-white p-8 text-center shadow-card">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-700">404 · Not Found</p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-ink">Page Unavailable</h1>
        <p className="mt-2 text-sm text-muted">The route you requested does not exist on this storefront.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Storefront
        </Link>
      </div>
    </div>
  );
}
