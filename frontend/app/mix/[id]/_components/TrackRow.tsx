"use client";

import { useState } from "react";
import type { MixTrack } from "@/lib/types";
import ErrorList from "./ErrorList";

type TrackRowProps = {
  mixTrack: MixTrack;
  isActive: boolean;
  /** Seek the simulated playhead to this track's start. */
  onPlay: () => void;
  onEdit: () => void;
  /** Resolves with server error messages; an empty list means success. */
  onRemove: () => Promise<string[]>;
  disabled?: boolean;
};

export default function TrackRow({
  mixTrack,
  isActive,
  onPlay,
  onEdit,
  onRemove,
  disabled = false,
}: TrackRowProps) {
  const { position, startTimecode, endTimecode, duration, track } = mixTrack;

  const [confirming, setConfirming] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  async function confirmRemove() {
    setRemoving(true);
    setErrors([]);
    const result = await onRemove();
    setRemoving(false);
    if (result.length > 0) {
      setErrors(result);
      setConfirming(false);
    }
  }

  return (
    <li
      aria-current={isActive ? "true" : undefined}
      className={`flex flex-col gap-2 rounded-xl border px-4 py-3 transition ${
        isActive
          ? "border-accent bg-accent/10 shadow-[0_0_24px_-8px] shadow-accent"
          : "border-line bg-surface hover:border-accent/50 hover:bg-surface-raised"
      }`}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onPlay}
          disabled={disabled}
          aria-label={`Play ${track.artist} – ${track.title} from ${startTimecode}`}
          className="flex min-w-0 flex-1 items-center gap-4 text-left disabled:cursor-not-allowed"
        >
          <span
            className={`w-6 text-right font-mono text-sm ${
              isActive ? "text-accent-soft" : "text-muted"
            }`}
          >
            {isActive ? "▶" : position}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{track.title}</span>
            <span className="block truncate text-sm text-muted">
              {track.artist}
            </span>
          </span>
          <span className="text-right font-mono text-sm">
            <span className="block text-signal">
              {startTimecode}
              {endTimecode ? ` – ${endTimecode}` : ""}
            </span>
            {duration && (
              <span className="block text-xs text-muted">{duration}</span>
            )}
          </span>
        </button>

        {confirming ? (
          <div
            role="group"
            aria-label={`Confirm removing ${track.title}`}
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={confirmRemove}
              disabled={removing}
              className="rounded-md bg-red-500/90 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-red-500 disabled:opacity-60"
            >
              {removing ? "Removing…" : "Remove"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={removing}
              className="rounded-md border border-line px-2.5 py-1.5 text-xs text-muted transition hover:text-foreground disabled:opacity-50"
            >
              Keep
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onEdit}
              disabled={disabled}
              aria-label={`Edit ${track.title}`}
              className="rounded-md border border-line px-2.5 py-1.5 text-xs text-muted transition hover:border-accent hover:text-foreground disabled:opacity-50"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                setErrors([]);
                setConfirming(true);
              }}
              disabled={disabled}
              aria-label={`Remove ${track.title}`}
              className="rounded-md border border-line px-2.5 py-1.5 text-xs text-muted transition hover:border-red-500/60 hover:text-red-300 disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        )}
      </div>

      {confirming && !removing && (
        <p className="text-xs text-muted">
          Remove “{track.title}” from this mix? This can’t be undone.
        </p>
      )}

      <ErrorList errors={errors} title="Couldn't remove track" />
    </li>
  );
}
