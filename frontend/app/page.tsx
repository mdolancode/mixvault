import Link from "next/link";
import { gql } from "@/lib/graphql";
import { MIXES_QUERY } from "@/lib/queries";
import type { MixesQueryData, MixSummary } from "@/lib/types";

function formatRecordedAt(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

async function loadMixes(): Promise<
  { ok: true; mixes: MixSummary[] } | { ok: false; message: string }
> {
  try {
    const data = await gql<MixesQueryData>(MIXES_QUERY);
    return { ok: true, mixes: data.mixes };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Could not load mixes.",
    };
  }
}

export default async function Home() {
  const result = await loadMixes();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-5 py-12">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-signal">
          Godai Tribe
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">MixVault</h1>
        <p className="mt-2 max-w-xl text-muted">
          Structured DJ mixes with track-level timing. Pick a mix to browse and
          edit its tracklist.
        </p>
      </header>

      <section aria-labelledby="mixes-heading" className="flex flex-col gap-3">
        <h2
          id="mixes-heading"
          className="text-sm font-medium uppercase tracking-widest text-muted"
        >
          Mixes
        </h2>

        {!result.ok ? (
          <div
            role="alert"
            className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-4 text-sm text-red-200"
          >
            <p className="font-medium text-red-100">Couldn&apos;t load mixes</p>
            <p className="mt-1">{result.message}</p>
            <p className="mt-2 text-red-300/80">
              Check that the Rails API is running and NEXT_PUBLIC_API_URL is
              correct.
            </p>
          </div>
        ) : result.mixes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-12 text-center text-sm text-muted">
            No mixes yet.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {result.mixes.map((mix) => {
              const recorded = formatRecordedAt(mix.recordedAt);
              const trackCount = mix.mixTracks.length;

              return (
                <li key={mix.id}>
                  <Link
                    href={`/mix/${mix.id}`}
                    className="group flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface p-5 transition hover:border-accent/70 hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-semibold group-hover:text-accent-soft">
                        {mix.title}
                      </h3>
                      <p className="mt-0.5 truncate text-sm text-muted">
                        {mix.djName}
                      </p>
                    </div>
                    <dl className="mt-auto flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-muted">
                      <div>
                        <dt className="sr-only">Length</dt>
                        <dd className="text-signal">{mix.duration}</dd>
                      </div>
                      <div>
                        <dt className="sr-only">Tracks</dt>
                        <dd>
                          {trackCount} {trackCount === 1 ? "track" : "tracks"}
                        </dd>
                      </div>
                      {recorded && (
                        <div>
                          <dt className="sr-only">Recorded</dt>
                          <dd>{recorded}</dd>
                        </div>
                      )}
                    </dl>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}