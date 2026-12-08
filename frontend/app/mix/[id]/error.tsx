"use client";

import Link from "next/link";
import { useEffect } from "react";

type MixErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/**
 * Error boundary for /mix/[id]. Shown when the mix can't be loaded or
 * rendered, most commonly because the Rails API is unreachable. In production
 * Next.js hides server error messages, so this copy stays generic.
 */
export default function MixError({ error, reset }: MixErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-xl flex-col items-center justify-center gap-5 px-5 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute h-56 w-56 rounded-full bg-accent/15 blur-3xl"
      />
      <p className="relative font-mono text-xs uppercase tracking-[0.25em] text-signal">
        MixVault by Godai Tribe
      </p>
      <h1 className="relative text-2xl font-semibold tracking-tight">
        We couldn&apos;t load this mix
      </h1>
      <p className="relative text-sm text-muted">
        The MixVault API didn&apos;t respond. Check that the Rails server and
        database are running, then try again.
      </p>

      <div role="alert" className="relative w-full">
        {error.digest && (
          <p className="rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs text-muted">
            Reference: {error.digest}
          </p>
        )}
      </div>

      <div className="relative flex items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-accent-soft"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-line px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-foreground"
        >
          All mixes
        </Link>
      </div>
    </main>
  );
}
