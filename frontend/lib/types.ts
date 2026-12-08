export type Track = {
  id: string;
  title: string;
  artist: string;
};

/** Track as returned by TRACKS_QUERY (used by the track picker). */
export type CatalogTrack = Track & {
  bpm: number;
  /** Null until the track's length is known. */
  durationSeconds: number | null;
  durationFormatted: string | null;
};

export type MixTrack = {
  id: string;
  position: number;
  startSeconds: number;
  endSeconds: number | null;
  startTimecode: string;
  endTimecode: string | null;
  duration: string | null;
  track: Track;
};

export type Mix = {
  id: string;
  title: string;
  djName: string;
  duration: string;
  durationSeconds: number;
  mixTracks: MixTrack[];
};

export type MixQueryData = { mix: Mix | null };

/** Lightweight mix shape for the directory listing (MIXES_QUERY). */
export type MixSummary = {
  id: string;
  title: string;
  djName: string;
  duration: string;
  durationSeconds: number;
  recordedAt: string | null;
  mixTracks: { id: string }[];
};

export type MixesQueryData = { mixes: MixSummary[] };

export type TracksQueryData = { tracks: CatalogTrack[] };

/**
 * Every Rails mutation payload carries `errors: [String!]!`. Validation
 * failures come back here, not in the top-level GraphQL `errors` array.
 */
export type MutationPayload = {
  errors: string[];
};

export type AddTrackToMixInput = {
  mixId: string;
  trackId: string;
  position: number;
  startSeconds: number;
};

export type UpdateTrackInMixInput = {
  mixId: string;
  trackId: string;
  position?: number;
  startSeconds?: number;
  /** Send `null` explicitly to clear the end time; omit to leave it untouched. */
  endSeconds?: number | null;
};

export type RemoveTrackFromMixInput = {
  mixId: string;
  trackId: string;
};

export type MixTrackPayload = MutationPayload & {
  mixTrack: MixTrack | null;
};

export type RemoveTrackPayload = MutationPayload & {
  success: boolean;
};
