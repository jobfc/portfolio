import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageMeta } from '@/components/common/PageMeta';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 pt-20 text-center">
      <PageMeta title="404 — Page Not Found" />
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#71717a]">Error 404</p>
      <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-white">
        Route not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#8a8a93]">
        The requested path does not exist in this portfolio application.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 border border-[#24242b] bg-[#0a0a0c] px-5 py-2.5 text-xs font-medium text-white transition hover:border-[#3b82f6]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Return Home
      </Link>
    </div>
  );
}
