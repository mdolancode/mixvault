"use client";

import { useRef } from "react";
import { formatTimecode } from "@/lib/time";
import type { PlaybackState } from "@/lib/usePlayback";
import Scrubber from "./Scrubber";

type PlaybackBarProps = {
  playback: PlaybackState;
};

function PreviousIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d="M6 5h2v14H6V5Zm3.5 7L19 5v14l-9.5-7Z" />
    </svg>
  );
}

function NextIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d="M16 5h2v14h-2V5ZM5 5l9.5 7L5 19V5Z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
      <path d="M8 5v14l11-7L8 5Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
      <path d="M6 5h4v14H6V5Zm8 0h4v14h-4V5Z" />
    </svg>
  );
}

const transportButton =
  "flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-35";

export default function PlaybackBar({ playback }: PlaybackBarProps) {
  const {
    currentSeconds,
    durationSeconds,
    isPlaying,
    tracks,
    activeTrack,
    canNext,
    canPrevious,
    toggle,
    play,
    pause,
    seek,
    next,
    previous,
  } = playback;

  // Pause while dragging so the timer doesn't fight the user, then resume
  // only if we were playing when the drag started.
  const resumeAfterScrubRef = useRef(false);

  function handleScrubStart() {
    resumeAfterScrubRef.current = isPlaying;
    if (isPlaying) pause();
  }

  function handleScrubEnd() {
    const shouldResume = resumeAfterScrubRef.current;
    resumeAfterScrubRef.current = false;
    if (shouldResume && currentSeconds < durationSeconds) play();
  }

  const noDuration = durationSeconds <= 0;

  return (
    <div
      role="region"
      aria-label="Simulated playback"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/90 backdrop-blur-md"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-2 px-5 pb-4 pt-3">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal">
              {isPlaying ? "Now playing" : "Paused"} · simulated
            </p>
            {activeTrack ? (
              <p className="truncate text-sm font-medium">
                <span className="font-mono text-muted">
                  {activeTrack.position}.
                </span>{" "}
                {activeTrack.track.artist} – {activeTrack.track.title}
              </p>
            ) : (
              <p className="truncate text-sm text-muted">
                {tracks.length === 0 ? "No tracks to play" : "Between tracks"}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={previous}
              disabled={!canPrevious}
              aria-label="Previous track"
              className={transportButton}
            >
              <PreviousIcon />
            </button>
            <button
              type="button"
              onClick={toggle}
              disabled={noDuration}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white transition hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button
              type="button"
              onClick={next}
              disabled={!canNext}
              aria-label="Next track"
              className={transportButton}
            >
              <NextIcon />
            </button>
          </div>

          <p
            className="w-28 shrink-0 text-right font-mono text-sm tabular-nums"
            aria-hidden
          >
            <span className="text-foreground">
              {formatTimecode(currentSeconds)}
            </span>
            <span className="text-muted"> / {formatTimecode(durationSeconds)}</span>
          </p>
        </div>

        <Scrubber
          currentSeconds={currentSeconds}
          durationSeconds={durationSeconds}
          tracks={tracks}
          activeTrack={activeTrack}
          onSeek={seek}
          onScrubStart={handleScrubStart}
          onScrubEnd={handleScrubEnd}
        />
      </div>
    </div>
  );
}
