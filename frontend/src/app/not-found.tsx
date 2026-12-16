import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-snow px-4 text-center text-ink dark:bg-[#071320] dark:text-snow">
      <h1 className="font-display text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-sm text-navy/70 dark:text-frost/70">
        The FestiSync page you requested could not be found.
      </p>
      <Link
        href="/"
        className="mt-5 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-snow dark:bg-glacier dark:text-ink"
      >
        Back to FestiSync
      </Link>
    </div>
  );
}
