"use client";

import { useState } from "react";
import { runMutation } from "@/lib/graphql";
import {
  ADD_TRACK_TO_MIX,
  REMOVE_TRACK_FROM_MIX,
  UPDATE_TRACK_IN_MIX,
} from "@/lib/mutations";
import type {
  MixTrack,
  MixTrackPayload,
  RemoveTrackPayload,
} from "@/lib/types";
import TrackForm, { type AddValues, type EditValues } from "./TrackForm";
import TrackRow from "./TrackRow";

type TracklistBuilderProps = {
  mixId: string;
  mixDuration: string;
  mixTracks: MixTrack[];
  activeTrackId: string | null;
  /** Start the simulated playhead at a track. */
  onPlayTrack: (mixTrack: MixTrack) => void;
  /** Re-read the mix from Rails after a successful mutation. */
  onChanged: () => Promise<void>;
};

type Mode =
  | { kind: "idle" }
  | { kind: "adding" }
  | { kind: "editing"; mixTrackId: string };

export default function TracklistBuilder({
  mixId,
  mixDuration,
  mixTracks,
  activeTrackId,
  onPlayTrack,
  onChanged,
}: TracklistBuilderProps) {
  const [mode, setMode] = useState<Mode>({ kind: "idle" });
  const [notice, setNotice] = useState<string | null>(null);

  const lastTrack = mixTracks.reduce<MixTrack | null>(
    (latest, current) =>
      latest === null || current.position > latest.position ? current : latest,
    null
  );

  const addDefaults = {
    position: lastTrack ? lastTrack.position + 1 : 1,
    // A convenience default only; Rails decides whether it's valid.
    startTimecode: lastTrack?.endTimecode ?? "",
  };

  async function handleAdd(values: AddValues): Promise<string[]> {
    const result = await runMutation<MixTrackPayload>(
      ADD_TRACK_TO_MIX,
      "addTrackToMix",
      {
        mixId,
        trackId: values.trackId,
        position: values.position,
        startSeconds: values.startSeconds,
      }
    );
    if (!result.ok) return result.errors;

    await onChanged();
    setMode({ kind: "idle" });
    setNotice("Track added.");
    return [];
  }

  async function handleEdit(
    mixTrack: MixTrack,
    values: EditValues
  ): Promise<string[]> {
    const input: Record<string, unknown> = {
      mixId,
      trackId: mixTrack.track.id,
      position: values.position,
      startSeconds: values.startSeconds,
    };
    // Only include endSeconds when it should change; `null` clears it.
    if (values.endSeconds !== undefined) input.endSeconds = values.endSeconds;

    const result = await runMutation<MixTrackPayload>(
      UPDATE_TRACK_IN_MIX,
      "updateTrackInMix",
      input
    );
    if (!result.ok) return result.errors;

    await onChanged();
    setMode({ kind: "idle" });
    setNotice("Track updated.");
    return [];
  }

  async function handleRemove(mixTrack: MixTrack): Promise<string[]> {
    const result = await runMutation<RemoveTrackPayload>(
      REMOVE_TRACK_FROM_MIX,
      "removeTrackFromMix",
      { mixId, trackId: mixTrack.track.id }
    );
    if (!result.ok) return result.errors;

    await onChanged();
    setNotice(`Removed “${mixTrack.track.title}”.`);
    return [];
  }

  const isAdding = mode.kind === "adding";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p role="status" className="text-xs text-signal">
          {notice}
        </p>
        <button
          type="button"
          onClick={() => {
            setNotice(null);
            setMode(isAdding ? { kind: "idle" } : { kind: "adding" });
          }}
          aria-expanded={isAdding}
          className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white transition hover:bg-accent-soft"
        >
          {isAdding ? "Close" : "+ Add track"}
        </button>
      </div>

      {isAdding && (
        <TrackForm
          mode="add"
          mixDuration={mixDuration}
          existingTrackIds={mixTracks.map((mixTrack) => mixTrack.track.id)}
          defaults={addDefaults}
          onSubmit={handleAdd}
          onCancel={() => setMode({ kind: "idle" })}
        />
      )}

      {mixTracks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
          No tracks in this mix yet. Add the first one.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {mixTracks.map((mixTrack) =>
            mode.kind === "editing" && mode.mixTrackId === mixTrack.id ? (
              <li key={mixTrack.id}>
                <TrackForm
                  mode="edit"
                  mixDuration={mixDuration}
                  mixTrack={mixTrack}
                  onSubmit={(values) => handleEdit(mixTrack, values)}
                  onCancel={() => setMode({ kind: "idle" })}
                />
              </li>
            ) : (
              <TrackRow
                key={mixTrack.id}
                mixTrack={mixTrack}
                isActive={mixTrack.id === activeTrackId}
                onPlay={() => onPlayTrack(mixTrack)}
                onEdit={() => {
                  setNotice(null);
                  setMode({ kind: "editing", mixTrackId: mixTrack.id });
                }}
                onRemove={() => handleRemove(mixTrack)}
              />
            )
          )}
        </ol>
      )}
    </div>
  );
}
