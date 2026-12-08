/**
 * Rails returns validation failures as `errors.full_messages` strings such as
 * "Start seconds must be > previous track start time (position 2)". They are
 * not keyed by field, so we match on the humanized attribute prefix to
 * highlight the relevant input. This is display-only; the server remains the
 * single source of truth for what is valid.
 */
export type FieldErrorFlags = {
  track: boolean;
  position: boolean;
  start: boolean;
  end: boolean;
};

export function fieldErrorFlags(errors: string[]): FieldErrorFlags {
  const has = (pattern: RegExp) => errors.some((message) => pattern.test(message));

  return {
    track: has(/^track\b/i),
    position: has(/^position\b/i),
    start: has(/^start seconds\b/i),
    end: has(/^end seconds\b/i),
  };
}
