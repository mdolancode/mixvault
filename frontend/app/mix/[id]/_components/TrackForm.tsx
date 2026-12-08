"use client";

import { useState, type FormEvent } from "react";
import { fieldErrorFlags } from "@/lib/errors";
import { parseTimecode } from "@/lib/time";
import type { MixTrack } from "@/lib/types";
import ErrorList from "./ErrorList";
import TrackPicker from "./TrackPicker";

export type AddValues = {
  trackId: string;
  position: number;
  startSeconds: number;
};

export type EditValues = {
  position: number;
  startSeconds: number;
  /** `null` clears the end time; `undefined` leaves it untouched. */
  endSeconds?: number | null;
};

type AddProps = {
  mode: "add";
  mixDuration: string;
  existingTrackIds: string[];
  defaults: { position: number; startTimecode: string };
  onSubmit: (values: AddValues) => Promise<string[]>;
  onCancel: () => void;
};

type EditProps = {
  mode: "edit";
  mixDuration: string;
  mixTrack: MixTrack;
  onSubmit: (values: EditValues) => Promise<string[]>;
  onCancel: () => void;
};

type TrackFormProps = AddProps | EditProps;

const inputBase =
  "w-full rounded-lg border bg-surface-raised px-3 py-2 text-sm outline-none transition focus:border-accent disabled:opacity-60";

function inputClass(invalid: boolean) {
  return `${inputBase} font-mono ${invalid ? "border-red-500/70" : "border-line"}`;
}

/**
 * Add/edit form for a mix track. It only parses input into numbers; all
 * ordering and timing rules are enforced by Rails (`MixTrack`) and surfaced
 * here through the mutation's `errors`.
 */
export default function TrackForm(props: TrackFormProps) {
  const isEdit = props.mode === "edit";

  const [trackId, setTrackId] = useState("");
  const [position, setPosition] = useState(
    props.mode === "edit"
      ? String(props.mixTrack.position)
      : String(props.defaults.position)
  );
  const [start, setStart] = useState(
    props.mode === "edit"
      ? props.mixTrack.startTimecode
      : props.defaults.startTimecode
  );
  const [end, setEnd] = useState(
    props.mode === "edit" ? (props.mixTrack.endTimecode ?? "") : ""
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState(false);

  const flags = fieldErrorFlags(errors);
  const formId = props.mode === "edit" ? `edit-${props.mixTrack.id}` : "add-track";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    // Local checks only cover input that can't be sent as a number at all.
    // Messages reuse the server's attribute prefixes so field highlighting
    // works the same for both.
    const problems: string[] = [];

    const positionValue = /^\d+$/.test(position.trim())
      ? Number(position.trim())
      : null;
    if (positionValue === null) {
      problems.push("Position must be a whole number");
    }

    const startValue = parseTimecode(start);
    if (startValue === null) {
      problems.push("Start seconds must be a timecode like 12:30");
    }

    const endTrimmed = end.trim();
    const endValue = endTrimmed === "" ? null : parseTimecode(endTrimmed);
    if (endTrimmed !== "" && endValue === null) {
      problems.push("End seconds must be a timecode like 12:30");
    }

    if (props.mode === "add" && trackId === "") {
      problems.push("Track must be selected");
    }

    if (problems.length > 0 || positionValue === null || startValue === null) {
      setErrors(problems);
      return;
    }

    setErrors([]);
    setPending(true);

    let result: string[];
    try {
      if (props.mode === "add") {
        result = await props.onSubmit({
          trackId,
          position: positionValue,
          startSeconds: startValue,
        });
      } else {
        // Blank end input clears an existing end time (sent as null) and is
        // otherwise omitted so the server leaves it untouched.
        let endSeconds: number | null | undefined;
        if (endValue !== null) endSeconds = endValue;
        else if (props.mixTrack.endSeconds !== null) endSeconds = null;

        result = await props.onSubmit({
          position: positionValue,
          startSeconds: startValue,
          endSeconds,
        });
      }
    } catch (error) {
      result = [error instanceof Error ? error.message : "Something went wrong."];
    }

    setPending(false);
    if (result.length > 0) setErrors(result);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={isEdit ? "Edit track" : "Add track to mix"}
      className="flex flex-col gap-4 rounded-xl border border-accent/50 bg-surface-raised/60 p-4"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium">
          {props.mode === "edit"
            ? `Edit “${props.mixTrack.track.title}”`
            : "Add a track"}
        </h3>
        <span className="font-mono text-xs text-muted">
          Mix length {props.mixDuration}
        </span>
      </div>

      {props.mode === "add" && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-track`} className="text-xs text-muted">
            Track
          </label>
          <TrackPicker
            id={`${formId}-track`}
            value={trackId}
            onChange={setTrackId}
            excludeTrackIds={props.existingTrackIds}
            disabled={pending}
            invalid={flags.track}
          />
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-position`} className="text-xs text-muted">
            Position
          </label>
          <input
            id={`${formId}-position`}
            inputMode="numeric"
            value={position}
            onChange={(event) => setPosition(event.target.value)}
            disabled={pending}
            aria-invalid={flags.position}
            className={inputClass(flags.position)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-start`} className="text-xs text-muted">
            Start (m:ss)
          </label>
          <input
            id={`${formId}-start`}
            value={start}
            onChange={(event) => setStart(event.target.value)}
            placeholder="0:00"
            disabled={pending}
            aria-invalid={flags.start}
            className={inputClass(flags.start)}
          />
        </div>

        {isEdit && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${formId}-end`} className="text-xs text-muted">
              End (m:ss, blank to clear)
            </label>
            <input
              id={`${formId}-end`}
              value={end}
              onChange={(event) => setEnd(event.target.value)}
              placeholder="—"
              disabled={pending}
              aria-invalid={flags.end}
              className={inputClass(flags.end)}
            />
          </div>
        )}
      </div>

      <ErrorList errors={errors} />

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={props.onCancel}
          disabled={pending}
          className="rounded-lg border border-line px-3.5 py-2 text-sm text-muted transition hover:text-foreground disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving…" : isEdit ? "Save changes" : "Add track"}
        </button>
      </div>
    </form>
  );
}
