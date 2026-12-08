"use client";

import { useEffect, useState } from "react";
import { gql } from "@/lib/graphql";
import { TRACKS_QUERY } from "@/lib/queries";
import type { CatalogTrack, TracksQueryData } from "@/lib/types";

type TrackPickerProps = {
  id: string;
  value: string;
  onChange: (trackId: string) => void;
  /** Tracks already in the mix are hidden (the server rejects duplicates). */
  excludeTrackIds: string[];
  disabled?: boolean;
  invalid?: boolean;
};

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; tracks: CatalogTrack[] };

/** "Artist – Title (7:08 · 124 BPM)"; the duration is omitted when unknown. */
function describeTrack(track: CatalogTrack): string {
  const details = [track.durationFormatted, `${track.bpm} BPM`].filter(Boolean);
  return `${track.artist} – ${track.title} (${details.join(" · ")})`;
}

export default function TrackPicker({
  id,
  value,
  onChange,
  excludeTrackIds,
  disabled = false,
  invalid = false,
}: TrackPickerProps) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    gql<TracksQueryData>(TRACKS_QUERY)
      .then((data) => {
        if (!cancelled) setState({ status: "ready", tracks: data.tracks });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            error instanceof Error ? error.message : "Could not load tracks.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  if (state.status === "error") {
    return (
      <div className="flex items-center gap-3 text-sm">
        <span className="text-red-300">{state.message}</span>
        <button
          type="button"
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((n) => n + 1);
          }}
          className="rounded-md border border-line px-2.5 py-1 text-xs text-muted transition hover:border-accent hover:text-foreground"
        >
          Retry
        </button>
      </div>
    );
  }

  const available =
    state.status === "ready"
      ? state.tracks.filter((track) => !excludeTrackIds.includes(track.id))
      : [];

  return (
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled || state.status === "loading"}
      aria-invalid={invalid}
      className={`w-full rounded-lg border bg-surface-raised px-3 py-2 text-sm outline-none transition focus:border-accent disabled:opacity-60 ${
        invalid ? "border-red-500/70" : "border-line"
      }`}
    >
      <option value="">
        {state.status === "loading"
          ? "Loading tracks…"
          : available.length === 0
            ? "No tracks left to add"
            : "Select a track"}
      </option>
      {available.map((track) => (
        <option key={track.id} value={track.id}>
          {describeTrack(track)}
        </option>
      ))}
    </select>
  );
}
