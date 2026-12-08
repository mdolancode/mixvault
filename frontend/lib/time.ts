/**
 * Display/input helpers only. Ordering and timing bounds are enforced by the
 * Rails `MixTrack` model; these functions never validate against other tracks.
 */

/** Matches the backend format: minutes are not wrapped at 60 (e.g. 75:05). */
export function formatTimecode(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * Parses "m:ss", "h:mm:ss" or a plain number of seconds into whole seconds.
 * Returns null when the input is not a well-formed timecode.
 */
export function parseTimecode(input: string): number | null {
  const value = input.trim();
  if (value === "") return null;

  if (/^\d+$/.test(value)) {
    return Number(value);
  }

  const parts = value.split(":");
  if (parts.length < 2 || parts.length > 3) return null;
  if (!parts.every((part) => /^\d+$/.test(part))) return null;

  const numbers = parts.map(Number);
  const seconds = numbers[numbers.length - 1];
  const minutes = numbers[numbers.length - 2];
  const hours = numbers.length === 3 ? numbers[0] : 0;

  if (seconds > 59) return null;
  if (numbers.length === 3 && minutes > 59) return null;

  return hours * 3600 + minutes * 60 + seconds;
}
