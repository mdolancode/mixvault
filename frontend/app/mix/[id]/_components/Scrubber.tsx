"use client";

import { useRef } from "react";
import { formatTimecode } from "@/lib/time";
import type { MixTrack } from "@/lib/types";

type ScrubberProps = {
  currentSeconds: number;
  durationSeconds: number;
  /** Tracks sorted by start time; each start renders as a boundary tick. */
  tracks: MixTrack[];
  activeTrack: MixTrack | null;
  onSeek: (seconds: number) => void;
  onScrubStart: () => void;
  onScrubEnd: () => void;
};

function percent(seconds: number, duration: number) {
  if (duration <= 0) return 0;
  return Math.min(100, Math.max(0, (seconds / duration) * 100));
}

export default function Scrubber({
  currentSeconds,
  durationSeconds,
  tracks,
  activeTrack,
  onSeek,
  onScrubStart,
  onScrubEnd,
}: ScrubberProps) {
  const scrubbingRef = useRef(false);

  const progress = percent(currentSeconds, durationSeconds);

  // Highlight the active track's span: its end if set, otherwise the next
  // track's start, otherwise the end of the mix.
  let segment: { left: number; width: number } | null = null;
  if (activeTrack) {
    const nextStart = tracks.find(
      (track) => track.startSeconds > activeTrack.startSeconds
    )?.startSeconds;
    const segmentEnd = activeTrack.endSeconds ?? nextStart ?? durationSeconds;
    const left = percent(activeTrack.startSeconds, durationSeconds);
    segment = {
      left,
      width: Math.max(0, percent(segmentEnd, durationSeconds) - left),
    };
  }

  function beginScrub() {
    if (scrubbingRef.current) return;
    scrubbingRef.current = true;
    onScrubStart();
  }

  function endScrub() {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    onScrubEnd();
  }

  return (
    <div className="relative h-8 w-full rounded-md focus-within:ring-2 focus-within:ring-accent/70">
      {/* Rail */}
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-line">
        {segment && (
          <div
            aria-hidden
            className="absolute inset-y-0 bg-accent/30"
            style={{ left: `${segment.left}%`, width: `${segment.width}%` }}
          />
        )}
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 bg-accent"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Track boundary ticks */}
      {durationSeconds > 0 &&
        tracks
          .filter(
            (track) =>
              track.startSeconds > 0 && track.startSeconds <= durationSeconds
          )
          .map((track) => (
            <span
              key={track.id}
              aria-hidden
              className="pointer-events-none absolute top-1/2 h-3.5 w-px -translate-y-1/2 bg-signal/70"
              style={{ left: `${percent(track.startSeconds, durationSeconds)}%` }}
            />
          ))}

      {/* Thumb */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-accent shadow"
        style={{ left: `${progress}%` }}
      />

      {/* Native range input gives us keyboard and touch support for free. */}
      <input
        type="range"
        min={0}
        max={durationSeconds}
        step="any"
        value={Math.min(currentSeconds, durationSeconds)}
        disabled={durationSeconds <= 0}
        aria-label="Seek"
        aria-valuetext={`${formatTimecode(currentSeconds)} of ${formatTimecode(durationSeconds)}`}
        onChange={(event) => onSeek(Number(event.target.value))}
        onPointerDown={beginScrub}
        onPointerUp={endScrub}
        onPointerCancel={endScrub}
        onBlur={endScrub}
        className="absolute inset-0 h-full w-full cursor-pointer touch-none opacity-0 disabled:cursor-not-allowed"
      />
    </div>
  );
}
