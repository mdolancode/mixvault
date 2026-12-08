# MixVault by Godai Tribe (Prototype)

MixVault is a prototype that models how a DJ uploads a finished
continuous mix and converts it into a structured, verified tracklist
with exact timing metadata.

Instead of treating a DJ mix as a single opaque audio file,
MixVault breaks it down into ordered tracks with start times,
durations, and attribution — making the mix explorable,
verifiable, and ready for downstream publishing workflows.

This project focuses on **domain modeling and API design** rather than
audio processing or real platform integrations.

---

## Why MixVault Exists

DJ mixes are central to electronic music culture, yet most platforms
treat them as unstructured audio with little visibility into
track attribution, timing, or rights.

MixVault explores what a **first-class mix data model** could look like:
- Explicit track ordering
- Precise timestamps
- Validation against a known promo pool
- Clear separation between submission and publishing

---

## Scope & Constraints

### In Scope
- Modeling real DJ mix workflows
- Enforcing track ordering and timing constraints
- Validating mixes against an approved track catalog
- Exposing clean GraphQL APIs for frontend consumption

### Explicitly Out of Scope
- Audio processing or waveform analysis
- Fingerprinting / Content ID
- Real Spotify / Apple Music delivery
- Royalty calculations or payouts

Publishing, verification, and **audio playback are simulated** to keep focus
on core logic. There are no real audio files: the playback bar is driven by a
timer, while tracklist edits go to the real Rails GraphQL API.

---

## Core Workflow

1. DJ creates a mix (metadata + duration)
2. DJ builds a tracklist using approved promo tracks only
3. Each track is assigned a position and start time
4. System validates ordering, timing, and duration bounds
5. Mix is marked ready for publishing (mocked)

---

## Tech Stack

### Backend
- Rails API
- PostgreSQL (Dockerized)
- GraphQL (graphql-ruby)
- Strong domain validation at the model layer

### Frontend
- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (dark-mode, CSS-first theme tokens in `globals.css`)
- Plain `fetch`-based GraphQL client in `frontend/lib/graphql.ts`
  (no extra data-fetching libraries)

---

## Frontend: MixVault by Godai Tribe

The Next.js app in `frontend/` is an interactive workspace on top of the
GraphQL API.

- **Mix directory (`/`)**: browse all mixes (title, DJ, length, track count)
  and open one. Shows a clear error if the API is unreachable.
- **Mix workspace (`/mix/[id]`)**:
  - **Interactive tracklist builder** - add, edit, and remove tracks using
    the real `addTrackToMix`, `updateTrackInMix`, and `removeTrackFromMix`
    mutations. Removing asks for confirmation.
  - **Validation error handling** - mutation payloads return
    `errors: [String!]!`. The UI shows them inline and highlights the
    affected field. The frontend only parses input (e.g. `m:ss` timecodes);
    ordering and timing rules stay in the Rails `MixTrack` model.
  - **Simulated playback bar** - Play/Pause, Previous/Next track, exact
    monospace timecodes, and a scrubber with track-boundary ticks. The
    active track row is highlighted and clicking a row seeks to it. Playback
    is a timer (no audio files, no speed controls).
  - **Error boundary** - `app/mix/[id]/error.tsx` renders a styled fallback
    when the Rails API is down.

### Running locally

```bash
# Backend (Rails API on :3000, PostgreSQL on :5432)
cd backend/mixvault_api
bundle install
bin/rails db:prepare
bin/rails server

# Frontend (Next.js on :3001)
cd frontend
echo "NEXT_PUBLIC_API_URL=http://localhost:3000/graphql" > .env.local
npm install
npm run dev
```

The browser calls GraphQL directly, so the backend enables CORS for
`http://localhost:3001` via `rack-cors` (`config/initializers/cors.rb`).
Restart Rails after changing it.

### Starter catalog (`catalog:enrich`)

Populate a development database with a Godai Tribe starter catalog so the
track picker has plenty to choose from:

```bash
cd backend/mixvault_api
bin/rails catalog:enrich
```

This task is additive and idempotent. It backfills any `Track` with a
missing `duration_seconds` (set to 420) and creates 8 progressive/electronic
house tracks under the **Godai Tribe** label using `find_or_create_by!`.
It never deletes anything.

> Do **not** run `bin/rails db:seed` against the development database; it
> runs `delete_all` on existing records.

---

## Screenshots

### Mix directory

Browse the four demo mixes and open one.

![Mix directory listing four demo mixes](docs/screenshots/screenshot-1.png)

### Mix workspace

The tracklist with exact timecodes and the simulated playback bar, with
Previous/Next, Play/Pause, a scrubber with track-boundary ticks, and
monospace timecodes. The playhead starts on the first track.

![Mix workspace with tracklist and paused simulated playback bar](docs/screenshots/screenshot-2.png)

### Add a track from the catalog

The track picker lists catalog tracks that aren't already in the mix, with
length and BPM.

![Add track form with the track picker dropdown open](docs/screenshots/screenshot-3.png)

### Server-side validation errors

Rails rejects a start time that breaks track ordering, and the UI shows the
message and highlights the offending field. The ordering rules live in the
`MixTrack` model, not in the frontend.

![Add track form showing a start time validation error](docs/screenshots/screenshot-4.png)

### Track added, playback running

After a successful add the tracklist refreshes from the API. The simulated
playback bar is running, and the active track row is highlighted.

![Updated tracklist with six tracks and playback in progress](docs/screenshots/screenshot-5.png)

---

## Domain Model

- **Label**
- **Track** (belongs to Label)
- **Mix**
- **MixTrack** (join model with position & timing)

Key design choice:
> Timing and ordering rules live in the domain layer,
> not in the frontend.

---

## Domain Logic Implemented

- Enforced track ordering by position
- Start/end time validation between adjacent tracks
- `end_seconds` validated against the next track's start time and,
  for the last track, the total mix duration (when set)
- Prevention of duplicate tracks in a mix
- Mix duration bounds enforced
- GraphQL mutations:
  - `createMix`
  - `addTrackToMix`
  - `updateTrackInMix`
  - `removeTrackFromMix`
- All logic validated via GraphiQL and the interactive frontend
- `Track.duration_seconds` is nullable in the schema and the GraphQL type
  (`durationSeconds` / `durationFormatted` return `null` when unknown)

> The `MixTrack` `end_seconds` boundary rules are verified with
> automated Rails model tests (`bin/rails test`).

---

## Known Gaps (Intentional)

These are **deliberately omitted** to keep the prototype focused:

- Automatic position re-normalization after deletions
- Cascading time recalculation on reorder
- Authentication / authorization

These would be natural next steps in a production system.

---

## Project Status

The backend domain model and API surface are complete enough
to support a real frontend and demonstrate production-style thinking.
The frontend now provides a mix directory, an interactive tracklist builder
backed by the GraphQL mutations, and a simulated playback bar synced to
track timestamps. Real audio playback remains out of scope.