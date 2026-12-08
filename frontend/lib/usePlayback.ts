"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MixTrack } from "./types";

/**
 * Simulated playback: there are no audio files, so a timer advances the
 * playhead in real time. Nothing here touches <audio>.
 */

const TICK_MS = 250;

/** Pressing Previous more than this far into a track restarts that track. */
const RESTART_THRESHOLD_SECONDS = 3;

type UsePlaybackOptions = {
  durationSeconds: number;
  mixTracks: MixTrack[];
};

/** Index of the last track that has started at `seconds`, or -1 before the first. */
function indexAt(tracks: MixTrack[], seconds: number): number {
  let index = -1;
  for (let i = 0; i < tracks.length; i += 1) {
    if (tracks[i].startSeconds <= seconds) index = i;
    else break;
  }
  return index;
}

export function usePlayback({ durationSeconds, mixTracks }: UsePlaybackOptions) {
  const [currentSeconds, setCurrentSeconds] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Source of truth for the playhead; state mirrors it for rendering. Only
  // written from event handlers and timer callbacks, never during render.
  const positionRef = useRef(0);

  const tracks = useMemo(
    () => [...mixTracks].sort((a, b) => a.startSeconds - b.startSeconds),
    [mixTracks]
  );

  const commit = useCallback(
    (seconds: number) => {
      const clamped = Math.min(Math.max(seconds, 0), Math.max(durationSeconds, 0));
      positionRef.current = clamped;
      setCurrentSeconds(clamped);
      return clamped;
    },
    [durationSeconds]
  );

  useEffect(() => {
    if (!isPlaying) return;

    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = (now - last) / 1000;
      last = now;

      const next = commit(positionRef.current + delta);
      if (next >= durationSeconds) setIsPlaying(false);
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [isPlaying, durationSeconds, commit]);

  const navIndex = indexAt(tracks, currentSeconds);
  const navTrack = navIndex >= 0 ? tracks[navIndex] : null;

  // A track is "active" from its start until its end (if set). A gap between
  // a track's end and the next start means nothing is active.
  const activeTrack =
    navTrack &&
    (navTrack.endSeconds === null || currentSeconds < navTrack.endSeconds)
      ? navTrack
      : null;

  const nextTrack = tracks[navIndex + 1] ?? null;
  const canNext = nextTrack !== null;
  const canPrevious = tracks.length > 0 && currentSeconds > 0;

  const play = useCallback(() => {
    if (durationSeconds <= 0) return;
    if (positionRef.current >= durationSeconds) commit(0);
    setIsPlaying(true);
  }, [durationSeconds, commit]);

  const pause = useCallback(() => setIsPlaying(false), []);

  const toggle = useCallback(() => {
    if (isPlaying) pause();
    else play();
  }, [isPlaying, play, pause]);

  const seek = useCallback(
    (seconds: number) => {
      commit(seconds);
    },
    [commit]
  );

  const next = useCallback(() => {
    const index = indexAt(tracks, positionRef.current);
    const target = tracks[index + 1];
    if (target) commit(target.startSeconds);
  }, [tracks, commit]);

  const previous = useCallback(() => {
    const position = positionRef.current;
    const index = indexAt(tracks, position);

    if (index < 0) {
      commit(0);
      return;
    }

    const current = tracks[index];
    if (position - current.startSeconds > RESTART_THRESHOLD_SECONDS) {
      commit(current.startSeconds);
    } else if (index > 0) {
      commit(tracks[index - 1].startSeconds);
    } else {
      commit(0);
    }
  }, [tracks, commit]);

  return {
    currentSeconds,
    durationSeconds,
    isPlaying,
    tracks,
    activeTrack,
    canNext,
    canPrevious,
    play,
    pause,
    toggle,
    seek,
    next,
    previous,
  };
}

export type PlaybackState = ReturnType<typeof usePlayback>;
