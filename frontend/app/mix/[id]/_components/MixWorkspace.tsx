"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { gql } from "@/lib/graphql";
import { MIX_QUERY } from "@/lib/queries";
import { usePlayback } from "@/lib/usePlayback";
import type { Mix, MixQueryData, MixTrack } from "@/lib/types";
import PlaybackBar from "./PlaybackBar";
import TracklistBuilder from "./TracklistBuilder";

type MixWorkspaceProps = {
  initialMix: Mix;
};

/**
 * Client-side owner of a mix's state. The server page fetches the first
 * snapshot; tracklist CRUD goes through the real Rails GraphQL API, while
 * playback is a simulated timer synced to the tracks' timestamps.
 */
export default function MixWorkspace({ initialMix }: MixWorkspaceProps) {
  const [mix, setMix] = useState<Mix>(initialMix);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const playback = usePlayback({
    durationSeconds: mix.durationSeconds,
    mixTracks: mix.mixTracks,
  });

  // Re-read the mix from Rails so ordering always reflects server state.
  const refreshMix = useCallback(async () => {
    setIsRefreshing(true);
    setSyncError(null);
    try {
      const data = await gql<MixQueryData>(MIX_QUERY, { id: initialMix.id });
      if (data.mix) {
        setMix(data.mix);
      } else {
        setSyncError("This mix no longer exists.");
      }
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : "Could not refresh the mix."
      );
    } finally {
      setIsRefreshing(false);
    }
  }, [initialMix.id]);

  const { seek, play } = playback;
  const handlePlayTrack = useCallback(
    (mixTrack: MixTrack) => {
      seek(mixTrack.startSeconds);
      play();
    },
    [seek, play]
  );

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-5 pb-40 pt-10">
      <header className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl"
        />
        <Link
          href="/"
          className="font-mono text-xs uppercase tracking-[0.25em] text-signal hover:underline"
        >
          ← MixVault by Godai Tribe
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {mix.title}
        </h1>
        <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <Stat label="DJ" value={mix.djName} />
          <Stat label="Length" value={mix.duration} mono />
          <Stat label="Tracks" value={String(mix.mixTracks.length)} mono />
        </dl>
      </header>

      <section aria-labelledby="tracklist-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2
            id="tracklist-heading"
            className="text-sm font-medium uppercase tracking-widest text-muted"
          >
            Tracklist
          </h2>
          <button
            type="button"
            onClick={refreshMix}
            disabled={isRefreshing}
            className="rounded-md border border-line px-3 py-1.5 text-xs text-muted transition hover:border-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRefreshing ? "Syncing…" : "Sync"}
          </button>
        </div>

        {syncError && (
          <p
            role="alert"
            className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
          >
            {syncError}
          </p>
        )}

        <TracklistBuilder
          mixId={mix.id}
          mixDuration={mix.duration}
          mixTracks={mix.mixTracks}
          activeTrackId={playback.activeTrack?.id ?? null}
          onPlayTrack={handlePlayTrack}
          onChanged={refreshMix}
        />
      </section>

      <PlaybackBar playback={playback} />
    </div>
  );
}

function Stat({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-widest text-muted">{label}</dt>
      <dd className={`mt-0.5 text-base ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}
